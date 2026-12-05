// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { percentage, pollKey, scheduledEnd } from "@/lib/episode-live-poll";

const db = vi.hoisted(() => ({
  ended: false,
  rpc: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: db.rpc } }));
vi.mock("@/content/episodes", () => ({
  EPISODES: [{ id: "ep005" }],
  getEpisode: (id: string) =>
    id === "ep005"
      ? {
          id,
          scheduledDate: "2026-11-28",
          durationMinutes: 90,
        }
      : undefined,
}));
vi.mock("@/content/polls", () => ({
  getEpisodePoll: (_episode: string, id: string) =>
    id === "round-1"
      ? {
          id,
          title: "Test",
          question: "Choose",
          options: [
            { id: "a", label: "A" },
            { id: "b", label: "B" },
          ],
          multiSelect: true,
          correctOptionIds: ["a", "b"],
          explanations: { a: "Answer A", b: "Answer B" },
          presentation: { revealOnly: true, revealLabel: "Reveal" },
        }
      : undefined,
  getEpisodePolls: (id: string) =>
    id === "ep005"
      ? [
          { id: "round-1", title: "Test" },
          { id: "round-2", title: "Paused" },
          { id: "old-round", title: "Archived", archived: true },
        ]
      : [],
}));

import { mutateEpisodeLivePoll, readEpisodeLivePoll } from "@/lib/episode-live-poll.server";

function request(mode = "", pin = "") {
  const query = new URLSearchParams({ episodeId: "ep005", pollId: "round-1", mode, pin });
  return new Request(`https://example.test/api/episode-live-polls?${query}`);
}
function post(body: object) {
  return new Request("https://example.test/api/episode-live-polls", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ episodeId: "ep005", pollId: "round-1", ...body }),
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-11-28T17:15:00Z"));
  db.ended = false;
  db.rpc.mockReset();
  db.rpc.mockImplementation(async (name: string, args: Record<string, unknown>) => {
    if (name === "episode_poll_get_state")
      return {
        data: {
          status: args["p_poll_key"] === "ep005:round-2" ? "paused" : "open",
          revealed: false,
          liveEnded: db.ended,
        },
        error: null,
      };
    if (name === "episode_poll_verify_pin") return { data: args["p_pin"] === "1026", error: null };
    if (name === "episode_poll_host_action")
      return args["p_pin"] === "1026"
        ? { data: { status: "open", revealed: false, liveEnded: false }, error: null }
        : { data: null, error: { message: "wrong_pin" } };
    if (name === "episode_poll_results")
      return { data: { total: 2, exactCorrect: 1, counts: { a: 2, b: 1 } }, error: null };
    if (name === "episode_poll_vote")
      return { data: { optionIds: args["p_option_ids"] }, error: null };
    throw new Error(`Unexpected RPC ${name}`);
  });
});
afterEach(() => vi.useRealTimers());

describe("episode-scoped live polls", () => {
  it("uses isolated keys and Cairo's scheduled end", () => {
    expect(pollKey("ep005", "round-1")).not.toBe(pollKey("ep006", "round-1"));
    expect(scheduledEnd("2026-11-28", 90)).toBe(Date.parse("2026-11-28T18:30:00Z"));
    expect(scheduledEnd("2026-07-11", 90)).toBe(Date.parse("2026-07-11T17:30:00Z"));
  });

  it("lists open episode polls for the existing permanent QR", async () => {
    const response = await readEpisodeLivePoll(
      new Request("https://example.test/api/episode-live-polls?mode=open-list"),
    );
    expect(await response.json()).toEqual({
      polls: [{ episodeId: "ep005", pollId: "round-1", title: "Test" }],
    });
  });

  it("leaves archived polls off the episode page list", async () => {
    const response = await readEpisodeLivePoll(
      new Request("https://example.test/api/episode-live-polls?mode=list&episodeId=ep005"),
    );
    expect(await response.json()).toEqual({
      polls: [
        { id: "round-1", title: "Test" },
        { id: "round-2", title: "Paused" },
      ],
    });
  });

  it("passes the poll's slide presentation settings to the browser", async () => {
    const body = await (await readEpisodeLivePoll(request())).json();
    expect(body.poll.presentation).toEqual({ revealOnly: true, revealLabel: "Reveal" });
  });

  it("keeps answers and results off the voter response and gated during the live", async () => {
    const publicResponse = await readEpisodeLivePoll(request());
    const publicBody = await publicResponse.text();
    expect(publicBody).not.toContain("Answer A");
    expect(publicBody).not.toContain("correctOptionIds");
    expect((await readEpisodeLivePoll(request("answers"))).status).toBe(403);
    expect((await readEpisodeLivePoll(request("results", "wrong"))).status).toBe(403);
    const host = await readEpisodeLivePoll(request("answers", "1026"));
    expect((await host.json()).answers.correctOptionIds).toEqual(["a", "b"]);
  });

  it("shows answers after the scheduled end or an early host end", async () => {
    db.ended = true;
    expect((await readEpisodeLivePoll(request("answers"))).status).toBe(200);
    db.ended = false;
    vi.setSystemTime(new Date("2026-11-28T18:30:00Z"));
    expect((await readEpisodeLivePoll(request("answers"))).status).toBe(200);
  });

  it("rejects a wrong PIN at the host RPC and validates multiple selections", async () => {
    const wrong = await mutateEpisodeLivePoll(post({ action: "open", pin: "wrong" }));
    expect(wrong.status).toBe(401);
    expect(db.rpc).toHaveBeenCalledWith(
      "episode_poll_host_action",
      expect.objectContaining({ p_pin: "wrong" }),
    );
    const duplicate = await mutateEpisodeLivePoll(
      post({ action: "vote", voterId: "device-000000000001", optionIds: ["a", "a"] }),
    );
    expect(duplicate.status).toBe(400);
    const valid = await mutateEpisodeLivePoll(
      post({ action: "vote", voterId: "device-000000000001", optionIds: ["a", "b"] }),
    );
    expect(valid.status).toBe(200);
  });

  it("counts each option against voters and supports before/after differences", async () => {
    const result = await (await readEpisodeLivePoll(request("results", "1026"))).json();
    expect(result.results.total).toBe(2);
    expect(result.results.options).toEqual([
      { id: "a", count: 2, percent: 100 },
      { id: "b", count: 1, percent: 50 },
    ]);
    expect(result.results.exactCorrectPercent).toBe(50);
    expect(percentage(3, 10) - percentage(1, 10)).toBe(20);
    expect(percentage(0, 0)).toBe(0);
  });
});
