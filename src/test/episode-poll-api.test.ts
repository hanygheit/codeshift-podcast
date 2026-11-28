// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { hostSessionCookie } from "@/lib/host-pin.server";

type Row = Record<string, unknown> & {
  poll_id?: unknown;
  participant_hash?: unknown;
  option_id?: unknown;
  option_ids?: unknown;
  id?: unknown;
  correct_option_ids?: unknown;
  options?: unknown;
  results_revealed?: unknown;
  network_hash?: unknown;
  status?: unknown;
  closes_at?: unknown;
  window_minutes?: unknown;
  updated_at?: unknown;
};
type DbError = { code: string; message: string };

/** In-memory stand-in for the service-role Supabase client used by /api/polls. */
const db = vi.hoisted(() => {
  const state = {
    polls: [] as Row[],
    poll_votes: [] as Row[],
    insertError: null as DbError | null,
    now: "2026-11-28T17:00:00.000Z",
  };

  class Query {
    private filters: ((row: Row) => boolean)[] = [];
    private write?: { kind: "insert" | "upsert" | "update"; row: Row };
    private sort?: { column: string; ascending: boolean };
    private maxRows?: number;
    constructor(private table: "polls" | "poll_votes") {}
    select() {
      return this;
    }
    eq(column: string, value: unknown) {
      this.filters.push((row) => row[column] === value);
      return this;
    }
    in(column: string, values: unknown[]) {
      this.filters.push((row) => values.includes(row[column]));
      return this;
    }
    order(column: string, { ascending = true } = {}) {
      this.sort = { column, ascending };
      return this;
    }
    not(column: string, _operator: string, value: unknown) {
      this.filters.push((row) => (row[column] ?? null) !== value);
      return this;
    }
    limit(value: number) {
      this.maxRows = value;
      return this;
    }
    insert(row: Row) {
      this.write = { kind: "insert", row };
      return this;
    }
    upsert(row: Row) {
      this.write = { kind: "upsert", row };
      return this;
    }
    update(row: Row) {
      this.write = { kind: "update", row };
      return this;
    }
    private rows() {
      const rows = state[this.table].filter((row) => this.filters.every((filter) => filter(row)));
      const sort = this.sort;
      if (sort)
        rows.sort(
          (a, b) =>
            String(a[sort.column]).localeCompare(String(b[sort.column])) *
            (sort.ascending ? 1 : -1),
        );
      return this.maxRows === undefined ? rows : rows.slice(0, this.maxRows);
    }
    async maybeSingle() {
      const rows = this.rows();
      return { data: rows[0] ?? null, error: null };
    }
    async single() {
      if (this.write) {
        const result = this.run();
        return { data: (result.data as Row[] | null)?.[0] ?? null, error: result.error };
      }
      const rows = this.rows();
      return rows[0]
        ? { data: rows[0], error: null }
        : { data: null, error: { code: "PGRST116", message: "not found" } };
    }
    private run(): { data: unknown; error: DbError | null; count?: number } {
      if (!this.write) return { data: this.rows(), error: null, count: this.rows().length };
      const { kind, row } = this.write;
      if (kind === "update") {
        const rows = this.rows();
        rows.forEach((existing) => Object.assign(existing, row));
        return { data: rows, error: null };
      }
      if (this.table === "polls") {
        const created = { id: crypto.randomUUID(), ...row };
        state.polls.push(created);
        return { data: [created], error: null };
      }
      const existing = state.poll_votes.find(
        (vote) => vote.poll_id === row.poll_id && vote.participant_hash === row.participant_hash,
      );
      if (state.insertError) return { data: null, error: state.insertError };
      if (kind === "upsert" && existing) {
        Object.assign(existing, row);
        return { data: null, error: null };
      }
      if (existing) return { data: null, error: { code: "23505", message: "duplicate key value" } };
      state.poll_votes.push({ id: crypto.randomUUID(), ...row });
      return { data: null, error: null };
    }
    then<T>(resolve: (value: { data: unknown; error: DbError | null }) => T) {
      return Promise.resolve(this.run()).then(resolve);
    }
  }

  const client = {
    from: (table: "polls" | "poll_votes") => new Query(table),
    rpc: async (name: string, args: { p_poll_id: string }) => {
      if (name === "poll_window_clock") {
        state.polls.forEach((poll) => {
          if (poll.status === "live" && poll.closes_at && String(poll.closes_at) <= state.now) {
            poll.status = "closed";
            poll.updated_at = state.now;
          }
        });
        return { data: state.now, error: null };
      }
      if (name === "poll_window_mutate") {
        const input = args as unknown as {
          p_poll_id: string;
          p_operation: string;
          p_timed: boolean;
          p_window_minutes?: number;
        };
        const poll = state.polls.find((poll) => poll.id === input.p_poll_id)!;
        if (input.p_operation === "extend-window") {
          if (poll.status !== "live" || !poll.closes_at || String(poll.closes_at) <= state.now)
            return { data: null, error: { code: "23514", message: "poll_window_not_live" } };
          poll.closes_at = new Date(Date.parse(String(poll.closes_at)) + 120_000).toISOString();
        } else if (input.p_operation.startsWith("open")) {
          state.polls.forEach((other) => {
            if (other.id !== poll.id && other.status === "live") other.status = "closed";
          });
          poll.status = "live";
          poll.results_revealed = false;
          poll.window_minutes = input.p_window_minutes ?? poll.window_minutes ?? 15;
          poll.closes_at =
            input.p_operation === "open-window" || input.p_timed
              ? new Date(Date.parse(state.now) + Number(poll.window_minutes) * 60_000).toISOString()
              : null;
        } else if (input.p_operation === "reset-window") {
          Object.assign(poll, { status: "draft", results_revealed: false, closes_at: null });
        } else poll.status = "closed";
        return { data: { poll, serverNow: state.now }, error: null };
      }
      const votes = state.poll_votes.filter((vote) => vote.poll_id === args.p_poll_id);
      if (name === "poll_multiple_results") {
        const poll = state.polls.find((poll) => poll.id === args.p_poll_id)!;
        const correct = poll.correct_option_ids as string[];
        const exact = votes.filter((vote) => {
          const selected = vote.option_ids as string[];
          return selected.length === correct.length && correct.every((id) => selected.includes(id));
        }).length;
        return {
          data: (poll.options as { id: string }[]).map(({ id }) => ({
            option_id: id,
            vote_count: votes.filter((vote) => (vote.option_ids as string[]).includes(id)).length,
            voter_count: votes.length,
            exact_correct_count: exact,
          })),
          error: null,
        };
      }
      const counts = new Map<string, number>();
      for (const vote of votes)
        counts.set(String(vote.option_id), (counts.get(String(vote.option_id)) ?? 0) + 1);
      return {
        data: [...counts].map(([option_id, vote_count]) => ({ option_id, vote_count })),
        error: null,
      };
    },
  };
  return { state, client };
});

vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: db.client }));

const { Route } = await import("@/routes/api/polls");
const handlers = (
  Route.options as unknown as {
    server: { handlers: Record<"GET" | "POST", (ctx: { request: Request }) => Promise<Response>> };
  }
).server.handlers;

const ORIGIN = "https://codeshift-podcast.lovable.app";
const OPEN_SLUG = "ep004-first-architecture-decision";
const options = ["a", "b", "c", "d"].map((id) => ({
  id,
  label: id.toUpperCase(),
  description: "",
}));

function get(query: string, cookie?: string) {
  return handlers.GET({
    request: new Request(`${ORIGIN}/api/polls?${query}`, {
      headers: cookie ? { cookie } : {},
    }),
  });
}

function vote(slug: string, optionId: string, cookie?: string, ip = "203.0.113.7") {
  return handlers.POST({
    request: new Request(`${ORIGIN}/api/polls`, {
      method: "POST",
      headers: {
        origin: ORIGIN,
        "content-type": "application/json",
        "cf-connecting-ip": ip,
        ...(cookie ? { cookie } : {}),
      },
      body: JSON.stringify({ operation: "vote", slug, optionId }),
    }),
  });
}

/** Opens the poll like the browser does and returns the signed voter cookie it set. */
async function visitor(): Promise<string> {
  const response = await get(`slug=${OPEN_SLUG}`);
  const setCookie = response.headers.get("set-cookie") ?? "";
  expect(setCookie).toMatch(/HttpOnly/);
  return setCookie.split(";")[0] ?? "";
}

beforeEach(() => {
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-existing-server-only-supabase-service-role-key");
  vi.stubEnv("HOST_ADMIN_PIN", "839204");
  vi.stubEnv("POLL_VOTE_SECRET", "test-secret-that-is-at-least-32-characters-long");
  db.state.now = "2026-11-28T17:00:00.000Z";
  db.state.insertError = null;
  db.state.poll_votes = [
    { poll_id: "open-1", participant_hash: "earlier-1", option_id: "d" },
    { poll_id: "open-1", participant_hash: "earlier-2", option_id: "d" },
    { poll_id: "open-1", participant_hash: "earlier-3", option_id: "b" },
  ];
  db.state.polls = [
    {
      id: "open-1",
      slug: OPEN_SLUG,
      episode_number: 4,
      title: "You're the Architect. What Would YOU Build?",
      question: "What's your FIRST architectural decision?",
      options,
      status: "open",
      results_revealed: false,
      updated_at: "2026-11-14T00:00:00Z",
    },
    {
      id: "live-1",
      slug: "ep003-agent-autonomy",
      episode_number: 3,
      title: "Live poll",
      question: "Live question",
      options,
      status: "live",
      results_revealed: false,
      updated_at: "2026-11-14T00:00:00Z",
    },
  ];
});

describe("always-open episode poll API", () => {
  it("uses the existing server connection for voter signing without a custom poll secret", async () => {
    vi.stubEnv("POLL_VOTE_SECRET", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-built-in-server-connection-key");
    const response = await get(`slug=${OPEN_SLUG}`);
    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
    vi.unstubAllEnvs();
  });

  it("reports a missing server connection instead of pretending public credentials can vote", async () => {
    vi.stubEnv("POLL_VOTE_SECRET", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    const response = await get(`slug=${OPEN_SLUG}`);
    expect(response.status).toBe(503);
    expect((await response.json()).error).toContain("server-side Supabase connection");
    vi.unstubAllEnvs();
  });

  it("hides community results until the visitor has voted", async () => {
    const response = await get(`slug=${OPEN_SLUG}`);
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.poll).toMatchObject({ slug: OPEN_SLUG, status: "open" });
    expect(body).not.toHaveProperty("results");
    expect(body).not.toHaveProperty("total");
    expect(body).not.toHaveProperty("myVote");
  });

  it("stores one vote and answers with the real aggregate results", async () => {
    const cookie = await visitor();
    const response = await vote(OPEN_SLUG, "b", cookie);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({ voted: true, myVote: "b", total: 4 });
    expect(body.results).toEqual(
      expect.arrayContaining([
        { optionId: "d", count: 2, percent: 50 },
        { optionId: "b", count: 2, percent: 50 },
      ]),
    );
    expect(db.state.poll_votes).toHaveLength(4);
  });

  it("keeps the first vote final and reports it when the same browser votes again", async () => {
    const cookie = await visitor();
    await vote(OPEN_SLUG, "a", cookie);
    const response = await vote(OPEN_SLUG, "c", cookie);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({ alreadyVoted: true, myVote: "a", total: 4 });
    expect(db.state.poll_votes.filter((row) => row.option_id === "c")).toHaveLength(0);
  });

  it("restores the vote and results after a page refresh", async () => {
    const cookie = await visitor();
    await vote(OPEN_SLUG, "d", cookie);
    const body = await (await get(`slug=${OPEN_SLUG}`, cookie)).json();
    expect(body).toMatchObject({ myVote: "d", total: 4 });
    expect(body.results).toContainEqual({ optionId: "d", count: 3, percent: 75 });
  });

  it("requires the signed voter cookie issued by the poll page", async () => {
    const response = await vote(OPEN_SLUG, "a");
    expect(response.status).toBe(403);
    expect(response.headers.get("set-cookie")).toMatch(/codeshift_poll_voter=/);
    expect(db.state.poll_votes).toHaveLength(3);

    const forged = await vote(OPEN_SLUG, "a", "codeshift_poll_voter=attacker.0000");
    expect(forged.status).toBe(403);
    expect(db.state.poll_votes).toHaveLength(3);
  });

  it("stores a keyed network hash, never the raw IP address", async () => {
    const cookie = await visitor();
    await vote(OPEN_SLUG, "a", cookie, "198.51.100.23");
    const stored = db.state.poll_votes.at(-1);
    expect(stored?.network_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(stored)).not.toContain("198.51.100.23");
  });

  it("maps the database network cap to a 429 without storing the vote", async () => {
    const cookie = await visitor();
    db.state.insertError = { code: "P0001", message: "poll_network_rate_limited" };
    const response = await vote(OPEN_SLUG, "a", cookie);
    expect(response.status).toBe(429);
    expect((await response.json()).error).toMatch(/network/);
    expect(db.state.poll_votes).toHaveLength(3);
  });

  it("treats a concurrent duplicate insert as already voted", async () => {
    const cookie = await visitor();
    db.state.insertError = { code: "23505", message: "duplicate key value" };
    const response = await vote(OPEN_SLUG, "a", cookie);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ alreadyVoted: true });
  });

  it("rejects unknown options, closed polls and cross-site posts", async () => {
    const cookie = await visitor();
    expect((await vote(OPEN_SLUG, "z", cookie)).status).toBe(400);

    const crossSite = await handlers.POST({
      request: new Request(`${ORIGIN}/api/polls`, {
        method: "POST",
        headers: { origin: "https://evil.example", "content-type": "application/json", cookie },
        body: JSON.stringify({ operation: "vote", slug: OPEN_SLUG, optionId: "a" }),
      }),
    });
    expect(crossSite.status).toBe(403);

    db.state.polls[0]!.status = "closed";
    expect((await vote(OPEN_SLUG, "a", cookie)).status).toBe(409);
    expect(db.state.poll_votes).toHaveLength(3);
  });
});

describe("host-controlled live poll API (unchanged)", () => {
  it("still lets a live voter change their answer and keeps results hidden until revealed", async () => {
    const cookie = await visitor();
    const first = await vote("ep003-agent-autonomy", "a", cookie);
    expect(await first.json()).toEqual({ voted: true, serverNow: db.state.now });
    await vote("ep003-agent-autonomy", "b", cookie);

    const liveVotes = db.state.poll_votes.filter((row) => row.poll_id === "live-1");
    expect(liveVotes).toEqual([expect.objectContaining({ option_id: "b" })]);
    expect(liveVotes[0]).not.toHaveProperty("network_hash");

    const body = await (await get("slug=ep003-agent-autonomy", cookie)).json();
    expect(body.myVote).toBe("b");
    expect(body).not.toHaveProperty("results");
  });

  it("serves only the live poll on /poll, never the open episode poll", async () => {
    const body = await (await get("")).json();
    expect(body.poll.slug).toBe("ep003-agent-autonomy");
  });
});

const MULTI_SLUG = "ep005-spot-the-bugs";
const multiOptions = ["a", "b", "c", "d", "e", "f"].map((id) => ({
  id,
  label: id.toUpperCase(),
  description: "",
}));
const HOST_PIN = "839204";

function post(body: Record<string, unknown>, cookie?: string, host = false) {
  return handlers.POST({
    request: new Request(`${ORIGIN}/api/polls`, {
      method: "POST",
      headers: {
        origin: ORIGIN,
        "content-type": "application/json",
        ...(cookie || host
          ? {
              cookie: [cookie, host ? hostSessionCookie(HOST_PIN).split(";")[0] : null]
                .filter(Boolean)
                .join("; "),
            }
          : {}),
      },
      body: JSON.stringify(body),
    }),
  });
}

describe("immutable multiple-choice live poll API", () => {
  beforeEach(() => {
    db.state.polls.push({
      id: "multi-1",
      slug: MULTI_SLUG,
      episode_number: 5,
      title: "Round 1: Spot the Bugs",
      question: "Select ALL",
      options: multiOptions,
      status: "live",
      results_revealed: false,
      allow_multiple: true,
      correct_option_ids: ["b", "c", "d", "e"],
    });
  });

  it("accepts an atomic array, restores it, and never leaks answers in GET or POST", async () => {
    const cookie = await visitor();
    const response = await post(
      { operation: "vote", slug: MULTI_SLUG, optionIds: ["b", "c", "d", "e"] },
      cookie,
    );
    expect(response.status).toBe(200);
    for (const body of [
      await response.json(),
      await (await get(`slug=${MULTI_SLUG}`, cookie)).json(),
    ]) {
      expect(body).toMatchObject({ poll: { allowMultiple: true }, myVotes: ["b", "c", "d", "e"] });
      expect(body.poll).not.toHaveProperty("correctOptionIds");
      expect(body.poll).not.toHaveProperty("correct_option_ids");
      expect(body).not.toHaveProperty("exactCorrectPercent");
      expect(body).not.toHaveProperty("hostAuthorized");
      expect(body).not.toHaveProperty("results");
      expect(body).not.toHaveProperty("total");
    }
    expect(db.state.poll_votes.filter((vote) => vote.poll_id === "multi-1")).toEqual([
      expect.objectContaining({ option_id: null, option_ids: ["b", "c", "d", "e"] }),
    ]);
  });

  it.each([null, "b", 42, [], ["b", "b"], ["b", "z"], [1], {}])(
    "rejects malformed selection %j without inserting a vote",
    async (optionIds) => {
      const cookie = await visitor();
      const response = await post({ operation: "vote", slug: MULTI_SLUG, optionIds }, cookie);
      expect(response.status).toBe(400);
      expect(db.state.poll_votes.filter((vote) => vote.poll_id === "multi-1")).toHaveLength(0);
    },
  );

  it("requires an initialized signed device identity and rejects legacy single bodies", async () => {
    const body = { operation: "vote", slug: MULTI_SLUG, optionIds: ["b"] };
    expect((await post(body)).status).toBe(403);
    expect((await post(body, "codeshift_poll_voter=forged.0000")).status).toBe(403);
    const cookie = await visitor();
    expect(
      (await post({ operation: "vote", slug: MULTI_SLUG, optionId: "b" }, cookie)).status,
    ).toBe(400);
  });

  it("returns 409 when the host closes the multiple poll between the read and insert", async () => {
    const cookie = await visitor();
    db.state.insertError = { code: "23514", message: "poll_multiple_closed" };
    const response = await post(
      { operation: "vote", slug: MULTI_SLUG, optionIds: ["b", "c"] },
      cookie,
    );
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "Voting closed. Watch the screen 👀" });
    expect(db.state.poll_votes.filter((vote) => vote.poll_id === "multi-1")).toHaveLength(0);
  });

  it("preserves the first submission across concurrent and repeated requests", async () => {
    const cookie = await visitor();
    const responses = await Promise.all([
      post({ operation: "vote", slug: MULTI_SLUG, optionIds: ["b", "c"] }, cookie),
      post({ operation: "vote", slug: MULTI_SLUG, optionIds: ["a", "f"] }, cookie),
    ]);
    const bodies = await Promise.all(responses.map((response) => response.json()));
    expect(bodies.filter((body) => body.voted)).toHaveLength(1);
    expect(bodies.filter((body) => body.alreadyVoted)).toHaveLength(1);
    expect(bodies.map((body) => body.myVotes)).toEqual([
      ["b", "c"],
      ["b", "c"],
    ]);
    const retry = await post(
      { operation: "vote", slug: MULTI_SLUG, optionIds: ["d", "e"] },
      cookie,
    );
    expect(await retry.json()).toMatchObject({ alreadyVoted: true, myVotes: ["b", "c"] });
    expect(db.state.poll_votes.filter((vote) => vote.poll_id === "multi-1")).toHaveLength(1);
  });

  it("uses voters as denominator, and exact sets exclude omissions AND decoys", async () => {
    db.state.poll_votes.push(
      ...[
        ["e", "d", "c", "b"],
        ["a", "b", "c", "d", "e"],
        ["b", "c", "d", "e", "f"],
        ["b", "c"],
      ].map((option_ids, index) => ({
        poll_id: "multi-1",
        participant_hash: `multi-${index}`,
        option_id: null,
        option_ids,
      })),
    );
    expect((await get(`slug=${MULTI_SLUG}&host=1`)).status).toBe(401);
    const host = await handlers.GET({
      request: new Request(`${ORIGIN}/api/polls?slug=${MULTI_SLUG}&host=1`, {
        headers: { cookie: hostSessionCookie(HOST_PIN).split(";")[0]! },
      }),
    });
    const hostBody = await host.json();
    expect(hostBody).toMatchObject({
      hostAuthorized: true,
      total: 4,
      exactCorrectPercent: 25,
      poll: { correctOptionIds: ["b", "c", "d", "e"] },
    });
    expect(hostBody.results).toEqual([
      { optionId: "a", count: 1, percent: 25 },
      { optionId: "b", count: 4, percent: 100 },
      { optionId: "c", count: 4, percent: 100 },
      { optionId: "d", count: 3, percent: 75 },
      { optionId: "e", count: 3, percent: 75 },
      { optionId: "f", count: 1, percent: 25 },
    ]);
    db.state.polls.at(-1)!.results_revealed = true;
    const publicBody = await (await get(`slug=${MULTI_SLUG}`)).json();
    expect(publicBody).toMatchObject({ total: 4, exactCorrectPercent: 25 });
    expect(publicBody.poll.correctOptionIds).toEqual(["b", "c", "d", "e"]);
    expect(publicBody).not.toHaveProperty("hostAuthorized");
  });

  it("shows zero-percent options and zero exact correctness with no votes after reveal", async () => {
    db.state.polls.at(-1)!.results_revealed = true;
    const body = await (await get(`slug=${MULTI_SLUG}`)).json();
    expect(body).toMatchObject({ total: 0, exactCorrectPercent: 0 });
    expect(body.results).toHaveLength(6);
    expect(body.results.every((result: { percent: number }) => result.percent === 0)).toBe(true);
  });

  it("does not treat a vote POST with a host session as an authorized host read", async () => {
    const cookie = await visitor();
    const body = await (
      await post(
        { operation: "vote", slug: MULTI_SLUG, optionIds: ["b", "c", "d", "e"] },
        cookie,
        true,
      )
    ).json();
    expect(body.poll).not.toHaveProperty("correctOptionIds");
    expect(body).not.toHaveProperty("exactCorrectPercent");
    expect(body).not.toHaveProperty("hostAuthorized");

    db.state.polls.at(-1)!.results_revealed = true;
    const revealed = await (
      await post({ operation: "vote", slug: MULTI_SLUG, optionIds: ["a"] }, cookie)
    ).json();
    expect(revealed).toMatchObject({
      alreadyVoted: true,
      myVotes: ["b", "c", "d", "e"],
      exactCorrectPercent: 100,
      total: 1,
      poll: { correctOptionIds: ["b", "c", "d", "e"] },
    });
    expect(revealed).not.toHaveProperty("hostAuthorized");
  });

  describe("database-clock poll windows", () => {
    beforeEach(() => {
      db.state.polls.push({
        id: "window-1",
        slug: "timed-round",
        title: "Spot the Bugs",
        question: "Select all",
        options,
        status: "draft",
        results_revealed: true,
        allow_multiple: true,
        correct_option_ids: ["b", "c"],
        window_minutes: 15,
        closes_at: null,
      });
    });
    const host = (operation: string, extra: Record<string, unknown> = {}) =>
      post({ operation, slug: "timed-round", ...extra }, undefined, true);

    it("opens atomically with the configured window, hides results, and returns a camelCase snapshot", async () => {
      const response = await host("open-window", { closesAt: "2099-01-01T00:00:00Z" });
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body).toMatchObject({
        hostAuthorized: true,
        serverNow: db.state.now,
        poll: {
          slug: "timed-round",
          status: "live",
          resultsRevealed: false,
          windowMinutes: 15,
          closesAt: "2026-11-28T17:15:00.000Z",
        },
      });
      expect(body.poll).not.toHaveProperty("closes_at");
      expect(body.poll).not.toHaveProperty("results_revealed");
      expect(db.state.polls.find((poll) => poll.id === "live-1")!.status).toBe("closed");
    });

    it("preserves legacy open without a deadline but applies timers to ordinary challenge opens", async () => {
      expect(
        (await post({ operation: "open", slug: "ep003-agent-autonomy" }, undefined, true)).status,
      ).toBe(200);
      expect(db.state.polls.find((poll) => poll.id === "live-1")!.closes_at).toBeNull();
      const opened = await host("open");
      expect((await opened.json()).poll.closesAt).toBe("2026-11-28T17:15:00.000Z");
    });

    it("validates create/update/duplicate window settings and duplicates with no deadline", async () => {
      for (const windowMinutes of [null, 0, 121, 1.5, "15"]) {
        expect((await host("open-window", { windowMinutes })).status).toBe(400);
        const input = {
          title: "Round",
          question: "Question",
          options,
          windowMinutes,
        };
        expect(
          (await post({ ...input, operation: "create", slug: "bad-window" }, undefined, true))
            .status,
        ).toBe(400);
        expect((await host("update", { ...input, newSlug: "timed-round" })).status).toBe(400);
        expect((await host("duplicate", { windowMinutes })).status).toBe(400);
      }
      const updated = await host("update", {
        title: "Round",
        question: "Question",
        options,
        newSlug: "timed-round",
        windowMinutes: 1,
      });
      expect((await updated.json()).poll.windowMinutes).toBe(1);
      const opened = await host("open-window");
      expect((await opened.json()).poll.closesAt).toBe("2026-11-28T17:01:00.000Z");
      const copy = await host("duplicate");
      expect((await copy.json()).poll).toMatchObject({
        status: "draft",
        windowMinutes: 1,
        closesAt: null,
        resultsRevealed: false,
      });
    });

    it("extends only an unexpired live deadline, closes explicitly, and resets without deleting votes", async () => {
      await host("open-window");
      const cookie = await visitor();
      await post({ operation: "vote", slug: "timed-round", optionIds: ["b", "c"] }, cookie);
      const extended = await host("extend-window");
      expect((await extended.json()).poll.closesAt).toBe("2026-11-28T17:17:00.000Z");
      expect((await host("close-window")).status).toBe(200);
      expect((await host("extend-window")).status).toBe(409);
      const reset = await host("reset-window");
      expect((await reset.json()).poll).toMatchObject({
        status: "draft",
        closesAt: null,
        resultsRevealed: false,
      });
      expect(db.state.poll_votes.filter((vote) => vote.poll_id === "window-1")).toHaveLength(1);
    });

    it("reconciles expiry globally and restores a closed timed poll on default and slug reloads", async () => {
      await host("open-window");
      db.state.now = "2026-11-28T17:15:00.000Z";
      for (const query of ["", "slug=timed-round"]) {
        const body = await (await get(query)).json();
        expect(body).toMatchObject({
          serverNow: db.state.now,
          poll: { slug: "timed-round", status: "closed" },
        });
        expect(body.poll).not.toHaveProperty("correctOptionIds");
        expect(body).not.toHaveProperty("exactCorrectPercent");
      }
      const authorized = await get(
        "slug=timed-round&host=true",
        hostSessionCookie(HOST_PIN).split(";")[0]!,
      );
      expect((await authorized.json()).poll.status).toBe("closed");
      expect((await host("extend-window")).status).toBe(409);
    });

    it.each([false, true])(
      "rejects late %s selection votes and translates a host-close trigger race",
      async (multiple) => {
        const poll = db.state.polls.at(-1)!;
        poll["allow_multiple"] = multiple;
        await host("open-window");
        const cookie = await visitor();
        const input = {
          operation: "vote",
          slug: "timed-round",
          ...(multiple ? { optionIds: ["b", "c"] } : { optionId: "b" }),
        };
        db.state.insertError = { code: "23514", message: "poll_voting_closed" };
        const raced = await post(input, cookie);
        expect(raced.status).toBe(409);
        expect(await raced.json()).toEqual({ error: "Voting closed. Watch the screen 👀" });
        db.state.insertError = null;
        db.state.now = "2026-11-28T17:15:00.000Z";
        const late = await post(input, cookie);
        expect(late.status).toBe(409);
        expect(await late.json()).toEqual({ error: "Voting closed. Watch the screen 👀" });
        expect(db.state.poll_votes.filter((vote) => vote.poll_id === "window-1")).toHaveLength(0);
      },
    );

    it("retains ordinary no-live behavior when no timed poll has closed", async () => {
      db.state.polls.forEach((poll) => {
        if (poll.status === "live") poll.status = "closed";
      });
      expect(await (await get("")).json()).toEqual({ poll: null, serverNow: db.state.now });
    });
  });
  it("defaults new legacy polls to single-choice and preserves omitted settings on update", async () => {
    const created = await post(
      {
        operation: "create",
        slug: "legacy-copy",
        title: "Legacy",
        question: "One answer",
        options,
      },
      undefined,
      true,
    );
    expect((await created.json()).poll).toMatchObject({
      allowMultiple: false,
      correctOptionIds: [],
    });
    const updated = await post(
      {
        operation: "update",
        slug: MULTI_SLUG,
        newSlug: MULTI_SLUG,
        title: "Renamed",
        question: "Select all",
        options: multiOptions,
      },
      undefined,
      true,
    );
    expect((await updated.json()).poll).toMatchObject({
      allowMultiple: true,
      correctOptionIds: ["b", "c", "d", "e"],
    });
  });

  it("validates create/update settings and copies them into a hidden draft", async () => {
    const base = {
      title: "New round",
      question: "Select all",
      options: multiOptions,
      allowMultiple: true,
      correctOptionIds: ["b", "c", "d", "e"],
    };
    for (const invalid of [
      { allowMultiple: "true" },
      { allowMultiple: null },
      { correctOptionIds: null },
      { correctOptionIds: ["b", "b"] },
      { correctOptionIds: ["z"] },
    ]) {
      const response = await post(
        { ...base, ...invalid, operation: "create", slug: "invalid-round" },
        undefined,
        true,
      );
      expect(response.status).toBe(400);
    }
    const created = await post(
      { ...base, operation: "create", slug: "new-round" },
      undefined,
      true,
    );
    expect(created.status).toBe(201);
    expect((await created.json()).poll).toMatchObject({
      allowMultiple: true,
      correctOptionIds: ["b", "c", "d", "e"],
      status: "draft",
      resultsRevealed: false,
    });
    const duplicate = await post({ operation: "duplicate", slug: MULTI_SLUG }, undefined, true);
    expect(duplicate.status).toBe(201);
    expect((await duplicate.json()).poll).toMatchObject({
      allowMultiple: true,
      correctOptionIds: ["b", "c", "d", "e"],
      status: "draft",
      resultsRevealed: false,
    });
    const invalidUpdate = await post(
      {
        ...base,
        operation: "update",
        slug: MULTI_SLUG,
        newSlug: MULTI_SLUG,
        correctOptionIds: ["z"],
      },
      undefined,
      true,
    );
    expect(invalidUpdate.status).toBe(400);
    const updated = await post(
      {
        ...base,
        operation: "update",
        slug: MULTI_SLUG,
        newSlug: MULTI_SLUG,
        correctOptionIds: ["c"],
      },
      undefined,
      true,
    );
    expect(updated.status).toBe(200);
    expect((await updated.json()).poll.correctOptionIds).toEqual(["c"]);
  });
});
