// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { HOST_ADMIN_PIN } from "@/lib/host-pin.server";

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => ({ select: () => ({ order: async () => ({ data: [], error: null }) }) }),
  },
}));

const { Route } = await import("@/routes/api/polls");
const handlers = (
  Route.options as unknown as {
    server: { handlers: Record<"GET" | "POST", (ctx: { request: Request }) => Promise<Response>> };
  }
).server.handlers;
const origin = "https://codeshift-podcast.lovable.app";
const login = (pin: string) =>
  handlers.POST({
    request: new Request(`${origin}/api/polls`, {
      method: "POST",
      headers: { origin, "Content-Type": "application/json" },
      body: JSON.stringify({ operation: "admin-login", pin }),
    }),
  });
afterEach(() => vi.unstubAllEnvs());

describe("server-only host PIN", () => {
  it("signs in without deployment auth secrets and authorizes the existing cookie", async () => {
    vi.stubEnv("POLL_ADMIN_TOKEN", "");
    vi.stubEnv("POLL_RESULTS_PIN", "");
    const response = await login(HOST_ADMIN_PIN);
    expect(response.status).toBe(200);
    const cookie = response.headers.get("set-cookie")!;
    expect(cookie).toContain("HttpOnly");
    expect(cookie).not.toContain(HOST_ADMIN_PIN);
    const admin = await handlers.GET({
      request: new Request(`${origin}/api/polls?admin=1`, {
        headers: { cookie: cookie.split(";")[0]! },
      }),
    });
    expect(admin.status).toBe(200);
  });
  it("rejects the wrong PIN with the exact message", async () => {
    const response = await login("wrong");
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Wrong PIN" });
  });
});
