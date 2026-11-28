// @vitest-environment node
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

type SqlDb = {
  exec: (sql: string) => Promise<unknown>;
  query: <T = Record<string, unknown>>(sql: string, args?: unknown[]) => Promise<{ rows: T[] }>;
  close: () => Promise<void>;
};
type SqlConstructor = new () => SqlDb;
let PGlite: SqlConstructor | undefined;
// Use an existing offline installation; do not add a production/test dependency.
try {
  const modulePath =
    process.env["PGLITE_MODULE_PATH"] ??
    createRequire(import.meta.url).resolve("@electric-sql/pglite");
  PGlite = (await import(/* @vite-ignore */ modulePath)).PGlite as SqlConstructor;
} catch (error) {
  if (process.env["PGLITE_MODULE_PATH"]) throw error;
}

describe.skipIf(!PGlite)(
  "host PIN / timed-window migration (actual PostgreSQL via offline PGlite)",
  () => {
    let db: SqlDb;
    let migrationBefore: unknown[];
    let migrationAfter: unknown[];
    const hash = "a".repeat(64);
    const legacy = "ep003-agent-autonomy";
    const timed = "ep005-spot-the-bugs";
    async function mutate(operation: string, slug = timed, timedWindow = true) {
      const { rows } = await db.query<{
        reply: { poll: Record<string, unknown>; serverNow: string };
      }>(
        `select public.poll_window_mutate(id, $1, $3) as reply from public.polls where slug = $2`,
        [operation, slug, timedWindow],
      );
      return rows[0]!.reply;
    }
    async function attempt(correct = false, ipHash = hash) {
      const { rows } = await db.query<{ admitted: boolean }>(
        "select public.poll_host_login_attempt($1, $2) as admitted",
        [ipHash, correct],
      );
      return rows[0]!.admitted;
    }
    async function submit(slug: string, participant: string, multiple: boolean) {
      return db.query(
        `insert into public.poll_votes (poll_id, participant_hash, option_id, option_ids)
       select id, $2, $3, $4 from public.polls where slug = $1`,
        [slug, participant, multiple ? null : "b", multiple ? ["b", "c"] : null],
      );
    }

    beforeAll(async () => {
      db = new PGlite!();
      await db.exec(
        "create role anon; create role authenticated; create role service_role bypassrls;",
      );
      const files = [
        "20261031000000_live_polls.sql",
        "20261114210000_open_episode_polls.sql",
        "20261114230000_secret_free_open_polls.sql",
        "20261128120000_ep005_live_polls.sql",
        "20261128164000_ep005_spot_the_bugs.sql",
      ];
      for (const file of files) {
        const sql = readFileSync(`supabase/migrations/${file}`, "utf8");
        // gen_random_uuid is built in; PGlite does not ship pgcrypto by default.
        await db.exec(sql.replace("create extension if not exists pgcrypto;", ""));
      }
      migrationBefore = (
        await db.query("select to_jsonb(p) as poll from public.polls p order by slug")
      ).rows;
      await db.exec(
        readFileSync("supabase/migrations/20261128170000_host_pin_poll_windows.sql", "utf8"),
      );
      migrationAfter = (
        await db.query(
          "select to_jsonb(p) - 'window_minutes' - 'closes_at' as poll from public.polls p order by slug",
        )
      ).rows;
    }, 60_000);
    beforeEach(async () => {
      await db.exec(
        "delete from public.poll_votes; delete from public.poll_host_login_attempts;" +
          "update public.polls set status = 'draft', closes_at = null, results_revealed = false, window_minutes = 15;",
      );
    });
    afterAll(async () => {
      await db?.close();
    });

    it("migrates old polls unchanged and bounds new settings", async () => {
      expect(migrationAfter).toEqual(migrationBefore);
      expect(
        (await db.query("select distinct window_minutes, closes_at from public.polls")).rows,
      ).toEqual([{ window_minutes: 15, closes_at: null }]);
      for (const value of [0, 121]) {
        await expect(
          db.query("update public.polls set window_minutes = $1", [value]),
        ).rejects.toMatchObject({ code: "23514" });
      }
    });

    it("admits five simultaneous wrong attempts and blocks even the correct PIN while locked", async () => {
      const replies = await Promise.all(Array.from({ length: 8 }, () => attempt()));
      expect(replies.filter(Boolean)).toHaveLength(5);
      expect(await attempt(true)).toBe(false);
      expect(await attempt(true, "b".repeat(64))).toBe(true);
      await db.query(
        "update public.poll_host_login_attempts set window_started_at = clock_timestamp() - interval '10 minutes' where ip_hash = $1",
        [hash],
      );
      expect(await attempt(true)).toBe(true);
      expect(
        (
          await db.query(
            "select wrong_attempts from public.poll_host_login_attempts where ip_hash = $1",
            [hash],
          )
        ).rows,
      ).toEqual([{ wrong_attempts: 0 }]);
    });

    it("does not reset before the ten-minute boundary and resets admitted failures after it", async () => {
      for (let index = 0; index < 5; index++) await attempt();
      await db.query(
        "update public.poll_host_login_attempts set window_started_at = clock_timestamp() - interval '9 minutes 59 seconds' where ip_hash = $1",
        [hash],
      );
      expect(await attempt()).toBe(false);
      await db.query(
        "update public.poll_host_login_attempts set window_started_at = clock_timestamp() - interval '10 minutes' where ip_hash = $1",
        [hash],
      );
      expect(await attempt()).toBe(true);
      expect(
        (
          await db.query(
            "select wrong_attempts from public.poll_host_login_attempts where ip_hash = $1",
            [hash],
          )
        ).rows,
      ).toEqual([{ wrong_attempts: 1 }]);
    });

    it("grants host RPCs only to service_role and keeps the login table RLS protected", async () => {
      for (const signature of [
        "public.poll_host_login_attempt(text,boolean)",
        "public.poll_window_mutate(uuid,text,boolean,integer)",
        "public.poll_window_clock()",
      ]) {
        for (const role of ["anon", "authenticated", "service_role"]) {
          const { rows } = await db.query<{ allowed: boolean }>(
            "select has_function_privilege($1::name, $2::text, 'EXECUTE') as allowed",
            [role, signature],
          );
          expect(rows[0]!.allowed).toBe(role === "service_role");
        }
      }
      const { rows } = await db.query<{ relrowsecurity: boolean }>(
        "select relrowsecurity from pg_class where oid = 'public.poll_host_login_attempts'::regclass",
      );
      expect(rows[0]!.relrowsecurity).toBe(true);
      await db.exec("set role anon");
      await expect(attempt()).rejects.toMatchObject({ code: "42501" });
      await db.exec("reset role");
    });

    it("serializes competing opens, uses DB time, and preserves untimed EP003", async () => {
      const untimed = await mutate("open", legacy, false);
      expect(untimed.poll["closes_at"]).toBeNull();
      const opened = await mutate("open-window");
      expect(Date.parse(String(opened.poll["closes_at"])) - Date.parse(opened.serverNow)).toBe(
        900_000,
      );
      await Promise.all([mutate("open-window"), mutate("open", legacy, false)]);
      expect(
        (await db.query("select slug from public.polls where status = 'live'")).rows,
      ).toHaveLength(1);
      await mutate("open", timed, false);
      expect(
        (
          await db.query(
            "select closes_at is not null as timed from public.polls where slug = $1",
            [timed],
          )
        ).rows,
      ).toEqual([{ timed: true }]);
    });

    it("extends exactly two minutes, refuses closed/expired extensions, and resets without clearing submissions", async () => {
      const opened = await mutate("open-window");
      await submit(timed, "first", true);
      const extended = await mutate("extend-window");
      expect(
        Date.parse(String(extended.poll["closes_at"])) -
          Date.parse(String(opened.poll["closes_at"])),
      ).toBe(120_000);
      await mutate("close-window");
      await expect(mutate("extend-window")).rejects.toMatchObject({
        message: "poll_window_not_live",
      });
      const reset = await mutate("reset-window");
      expect(reset.poll).toMatchObject({
        status: "draft",
        results_revealed: false,
        closes_at: null,
      });
      expect((await db.query("select count(*)::int as count from public.poll_votes")).rows).toEqual(
        [{ count: 1 }],
      );
      await mutate("open-window");
      await db.query("update public.polls set closes_at = clock_timestamp() where slug = $1", [
        timed,
      ]);
      await expect(mutate("extend-window")).rejects.toMatchObject({
        message: "poll_window_not_live",
      });
      await db.query("select public.poll_window_clock()");
      expect(
        (await db.query("select status from public.polls where slug = $1", [timed])).rows,
      ).toEqual([{ status: "closed" }]);
    });

    it.each([false, true])(
      "rejects direct late inserts/upserts for selection mode %s without any preceding GET",
      async (multiple) => {
        const slug = multiple ? timed : legacy;
        await mutate("open-window", slug);
        await submit(slug, "first", multiple);
        // A transaction-start `now()` guard would wrongly admit this submission.
        await db.exec("begin");
        await db.query(
          "update public.polls set closes_at = clock_timestamp() + interval '20 milliseconds' where slug = $1",
          [slug],
        );
        await db.query("select pg_sleep(0.03)");
        await expect(submit(slug, "late", multiple)).rejects.toMatchObject({
          message: "poll_voting_closed",
        });
        await db.exec("rollback");
        await mutate("close-window", slug);
        await expect(submit(slug, "closed", multiple)).rejects.toMatchObject({
          message: "poll_voting_closed",
        });
        await expect(
          db.query(
            `insert into public.poll_votes (poll_id, participant_hash, option_id, option_ids)
       select id, 'first', $2, $3 from public.polls where slug = $1
       on conflict (poll_id, participant_hash) do update set
         option_id = excluded.option_id, option_ids = excluded.option_ids, updated_at = clock_timestamp()`,
            [slug, multiple ? null : "c", multiple ? ["c"] : null],
          ),
        ).rejects.toMatchObject({ message: "poll_voting_closed" });
        expect(
          (await db.query("select count(*)::int as count from public.poll_votes")).rows,
        ).toEqual([{ count: 1 }]);
      },
    );
  },
);
