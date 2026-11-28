// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHmac } from "node:crypto";
import {
  getHostPin,
  hostClientHash,
  HOST_PIN_NOT_CONFIGURED,
  hostSessionAuthorized,
  hostSessionCookie,
} from "@/lib/host-pin.server";

const db = vi.hoisted(() => {
  const attempts = new Map<string, { start: number; wrong: number }>();
  const rpc = vi.fn(async (name: string, args?: { p_ip_hash: string; p_correct: boolean }) => {
    if (name === "poll_window_clock") return { data: new Date().toISOString(), error: null };
    const now = Date.now();
    const key = args!.p_ip_hash;
    let attempt = attempts.get(key);
    if (!attempt || now >= attempt.start + 600_000) {
      attempt = { start: now, wrong: 0 };
      attempts.set(key, attempt);
    }
    if (attempt.wrong >= 5) return { data: false, error: null };
    if (args!.p_correct) {
      attempt.wrong = 0;
      attempt.start = now;
    } else attempt.wrong++;
    return { data: true, error: null };
  });
  return { attempts, rpc };
});
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => ({ select: () => ({ order: async () => ({ data: [], error: null }) }) }),
    rpc: db.rpc,
  },
}));
vi.mock("@/lib/episode-poll-store.server", () => ({
  supabaseEpisodePollStore: async () => ({
    hostResults: async () => ({ body: { total: 2 }, status: 200 }),
    state: async () => ({ body: { poll: null }, status: 200 }),
  }),
}));

const { Route } = await import("@/routes/api/polls");
const handlers = (
  Route.options as unknown as {
    server: { handlers: Record<"GET" | "POST", (ctx: { request: Request }) => Promise<Response>> };
  }
).server.handlers;
const origin = "https://codeshift-podcast.lovable.app";
const pin = "839204";
function post(body: Record<string, unknown>, ip = "203.0.113.7", cookie?: string) {
  return handlers.POST({
    request: new Request(`${origin}/api/polls`, {
      method: "POST",
      headers: {
        origin,
        "Content-Type": "application/json",
        ...(ip ? { "cf-connecting-ip": ip } : {}),
        ...(cookie ? { cookie } : {}),
      },
      body: JSON.stringify(body),
    }),
  });
}
const login = (supplied: unknown, ip?: string) =>
  post({ operation: "admin-login", pin: supplied }, ip);
const get = (query: string, headers?: HeadersInit) =>
  handlers.GET({
    request: new Request(`${origin}/api/polls?${query}`, headers ? { headers } : {}),
  });
const hostOperations = [
  "admin-login",
  "admin-logout",
  "create",
  "update",
  "duplicate",
  "open",
  "close",
  "reveal",
  "hide",
  "open-window",
  "close-window",
  "extend-window",
  "reset-window",
  "episode-results",
];

beforeEach(() => {
  vi.stubEnv("HOST_ADMIN_PIN", pin);
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-existing-server-only-supabase-service-role-key");
  vi.stubEnv("POLL_VOTE_SECRET", "test-server-secret-with-more-than-32-characters");
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-11-28T17:00:00Z"));
  db.attempts.clear();
  db.rpc.mockClear();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("deployment-only host PIN", () => {
  it.each(["", "123", "１２３４", "1234\n", "1234 ", "abcd"])(
    "does not configure invalid secret %j",
    (value) => {
      vi.stubEnv("HOST_ADMIN_PIN", value);
      expect(getHostPin()).toBeNull();
    },
  );

  it("requires the new secret on every host route, ignoring legacy secrets and query flags", async () => {
    vi.stubEnv("HOST_ADMIN_PIN", "");
    vi.stubEnv("POLL_ADMIN_TOKEN", pin);
    vi.stubEnv("POLL_RESULTS_PIN", pin);
    for (const operation of hostOperations) {
      const reply = await post({ operation, slug: "test", pin });
      expect(reply.status).toBe(503);
      expect(await reply.json()).toEqual({ error: HOST_PIN_NOT_CONFIGURED });
    }
    for (const query of [
      "admin=1",
      "admin=true",
      "host=1",
      "host=true",
      "episodePoll=test&host=true",
    ]) {
      const reply = await get(query, { authorization: `Bearer ${pin}` });
      expect(reply.status).toBe(503);
      expect(await reply.json()).toEqual({ error: HOST_PIN_NOT_CONFIGURED });
    }
    expect(db.rpc).not.toHaveBeenCalled();
  });

  it("protects every host operation and both host flags without accepting bearer auth", async () => {
    for (const operation of hostOperations.filter(
      (op) => !["admin-login", "episode-results"].includes(op),
    )) {
      expect((await post({ operation, slug: "test" })).status).toBe(401);
    }
    for (const query of [
      "admin=1",
      "admin=true",
      "host=1",
      "host=true",
      "episodePoll=test&host=1",
    ]) {
      expect((await get(query, { authorization: `Bearer ${pin}` })).status).toBe(401);
    }
  });

  it("signs a secure strict 12h cookie, checks its signature/expiry, and revokes it on PIN rotation", async () => {
    const reply = await login(pin);
    expect(reply.status).toBe(200);
    const cookie = reply.headers.get("set-cookie")!;
    expect(cookie).toContain("Max-Age=43200; HttpOnly; Secure; SameSite=Strict");
    expect(cookie).not.toContain(pin);
    const session = cookie.split(";")[0]!;
    const [expires, signature] = session.split("=")[1]!.split(".");
    const pinOnlySignature = createHmac("sha256", pin).update(expires!).digest("hex");
    expect(signature).not.toBe(pinOnlySignature);
    expect(
      (
        await get("admin=1", {
          cookie: `codeshift_poll_admin=${expires}.${pinOnlySignature}`,
        })
      ).status,
    ).toBe(401);
    const authorized = await get("admin=1", { cookie: session });
    expect(authorized.status).toBe(200);
    expect(await authorized.json()).toMatchObject({ hostAuthorized: true });
    expect((await get("admin=1", { cookie: `${session}0` })).status).toBe(401);
    vi.stubEnv("HOST_ADMIN_PIN", "992211");
    expect((await get("admin=1", { cookie: session })).status).toBe(401);
    vi.stubEnv("HOST_ADMIN_PIN", pin);
    vi.advanceTimersByTime(12 * 60 * 60 * 1000);
    expect((await get("admin=1", { cookie: session })).status).toBe(401);
  });

  it("clears the cookie securely on authorized logout", async () => {
    const cookie = hostSessionCookie(pin).split(";")[0]!;
    const reply = await post({ operation: "admin-logout" }, undefined, cookie);
    expect(reply.headers.get("set-cookie")).toContain(
      "Max-Age=0; HttpOnly; Secure; SameSite=Strict",
    );
  });

  it("accepts PIN/session for episode-results and issues the same session without leaking host access publicly", async () => {
    expect((await post({ operation: "episode-results", slug: "test", pin: "wrong" })).status).toBe(
      401,
    );
    const reply = await post({ operation: "episode-results", slug: "test", pin });
    expect(await reply.json()).toMatchObject({ total: 2, hostAuthorized: true });
    const cookie = reply.headers.get("set-cookie")!.split(";")[0]!;
    const sessionReply = await post(
      { operation: "episode-results", slug: "test" },
      undefined,
      cookie,
    );
    expect(sessionReply.status).toBe(200);
    expect(sessionReply.headers.get("set-cookie")).toBeNull();
    expect(await (await get("episodePoll=test")).json()).not.toHaveProperty("hostAuthorized");
  });

  it("admits exactly five wrong PIN calls, blocks the correct PIN during lockout, and resets at ten minutes", async () => {
    const replies = await Promise.all(Array.from({ length: 8 }, () => login("wrong")));
    expect(replies.map((reply) => reply.status)).toEqual([401, 401, 401, 401, 401, 429, 429, 429]);
    expect(await replies[0]!.json()).toEqual({ error: "Wrong PIN" });
    expect((await login(pin)).status).toBe(429);
    expect((await login(pin, "203.0.113.8")).status).toBe(200);
    vi.advanceTimersByTime(599_999);
    expect((await login(pin)).status).toBe(429);
    vi.advanceTimersByTime(1);
    expect((await login(pin)).status).toBe(200);
    expect((await login("wrong")).status).toBe(401);
  });

  it("never accepts old token bodies and sends only hashes/correctness to the durable RPC", async () => {
    expect((await post({ operation: "admin-login", token: pin })).status).toBe(401);
    await login(pin);
    const args = db.rpc.mock.calls.at(-1)![1]!;
    expect(args).toEqual({ p_ip_hash: expect.stringMatching(/^[0-9a-f]{64}$/), p_correct: true });
    expect(JSON.stringify(args)).not.toContain(pin);
    expect(JSON.stringify(args)).not.toContain("203.0.113.7");
  });

  it("normalizes the full IP, not a network, and shares the missing-IP fallback", async () => {
    const hash = (ip: string) =>
      hostClientHash(
        new Request(origin, { headers: ip ? { "cf-connecting-ip": ip } : {} }),
        "server-key",
      );
    expect(hash("2001:DB8:0:0:0:0:0:1")).toBe(hash("2001:db8::1"));
    expect(hash("2001:db8::1")).not.toBe(hash("2001:db8::2"));
    expect(hash("::ffff:203.0.113.7")).toBe(hash("203.0.113.7"));
    expect(hash("")).toBe(hash("invalid"));
    for (let index = 0; index < 5; index++) expect((await login("wrong", "")).status).toBe(401);
    expect((await login(pin, "")).status).toBe(429);
    const valid = new Request(origin, {
      headers: { cookie: hostSessionCookie(pin).split(";")[0]! },
    });
    expect(hostSessionAuthorized(valid, pin)).toBe(true);
  });

  it("fails closed when the durable database check is unavailable", async () => {
    db.rpc.mockResolvedValueOnce({ data: null, error: { code: "PGRST202" } } as never);
    const reply = await login(pin);
    expect(reply.status).toBe(503);
    expect(reply.headers.get("set-cookie")).toBeNull();
  });

  it("never falls back to PIN-only signing when the existing server connection is missing", async () => {
    const cookie = hostSessionCookie(pin).split(";")[0]!;
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    expect(() => hostSessionCookie(pin)).toThrow("Set SUPABASE_SERVICE_ROLE_KEY.");
    expect(() => hostSessionAuthorized(new Request(origin, { headers: { cookie } }), pin)).toThrow(
      "Set SUPABASE_SERVICE_ROLE_KEY.",
    );
    for (const reply of [await login(pin), await get("admin=1", { cookie })]) {
      expect(reply.status).toBe(503);
      expect(await reply.json()).toEqual({
        error:
          "Host sessions need the deployment's server-side Supabase connection. Set SUPABASE_SERVICE_ROLE_KEY.",
      });
      expect(reply.headers.get("set-cookie")).toBeNull();
    }
  });
});
