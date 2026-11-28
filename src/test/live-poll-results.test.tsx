import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LivePollResults } from "@/components/deck/live-poll-results";

const poll = {
  id: "1",
  slug: "ep005-green-pr",
  episodeNumber: 5,
  title: "Poll",
  question: "Vote",
  options: [
    { id: "a", label: "A — Approve", description: "" },
    { id: "b", label: "B — Request changes", description: "" },
  ],
  status: "live",
  resultsRevealed: false,
};
const result = {
  poll,
  total: 4,
  results: [
    { optionId: "a", count: 1, percent: 25 },
    { optionId: "b", count: 3, percent: 75 },
  ],
};
const response = (body: object, status = 200) =>
  ({ ok: status === 200, status, json: async () => body }) as Response;
const flush = async () => {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });
};

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("live poll results", () => {
  it("shows host bars and total, and stops polling after unmount", async () => {
    const fetch = vi.fn().mockResolvedValue(response(result));
    vi.stubGlobal("fetch", fetch);
    const view = render(<LivePollResults slug="ep005-green-pr" />);
    await flush();
    expect(screen.getByText("4 votes")).toBeTruthy();
    expect(screen.getByText("75% (3)")).toBeTruthy();
    await act(async () => vi.advanceTimersByTimeAsync(3000));
    expect(fetch).toHaveBeenCalledTimes(2);
    view.unmount();
    await act(async () => vi.advanceTimersByTimeAsync(6000));
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("falls back to public hidden results after a 401", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response({}, 401))
      .mockResolvedValueOnce(response({ poll }));
    vi.stubGlobal("fetch", fetch);
    render(<LivePollResults slug="ep005-green-pr" />);
    await flush();
    expect(screen.getByText("Results appear when the hosts reveal them")).toBeTruthy();
    expect(fetch.mock.calls[1]?.[0]).toBe("/api/polls?slug=ep005-green-pr");
  });

  it("keeps public poll access working when the host PIN is not configured", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(
        response(
          {
            error: "Host PIN is not configured. Set HOST_ADMIN_PIN in Lovable Cloud → Secrets.",
          },
          503,
        ),
      )
      .mockResolvedValueOnce(response({ poll }));
    vi.stubGlobal("fetch", fetch);
    render(<LivePollResults slug="ep005-green-pr" />);
    await flush();
    expect(fetch.mock.calls[1]?.[0]).toBe("/api/polls?slug=ep005-green-pr");
    expect(screen.getByText("Results appear when the hosts reveal them")).toBeTruthy();
    expect(screen.queryByText("Reconnecting…")).toBeNull();
  });

  it("does not conceal database failures as a missing host PIN", async () => {
    const fetch = vi.fn().mockResolvedValue(
      response(
        {
          error: "The live-poll database migration has not been applied.",
        },
        503,
      ),
    );
    vi.stubGlobal("fetch", fetch);
    render(<LivePollResults slug="ep005-green-pr" />);
    await flush();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Reconnecting…")).toBeTruthy();
  });

  it("shows revealed public results", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(response({}, 401)).mockResolvedValueOnce(response(result)),
    );
    render(<LivePollResults slug="ep005-green-pr" />);
    await flush();
    expect(screen.getByText("25% (1)")).toBeTruthy();
  });

  it("shows opening vote markers on a re-vote", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(result)));
    render(<LivePollResults slug="ep005-green-pr-revote" compareWith="ep005-green-pr" />);
    await flush();
    expect(screen.getByText("Opening vote: 25%")).toBeTruthy();
    expect(screen.getByText("Opening vote: 75%")).toBeTruthy();
  });

  it("retains the last good frame on network errors", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response(result))
      .mockRejectedValue(new Error("offline"));
    vi.stubGlobal("fetch", fetch);
    render(<LivePollResults slug="ep005-green-pr" />);
    await flush();
    await act(async () => vi.advanceTimersByTimeAsync(3000));
    expect(screen.getByText("4 votes")).toBeTruthy();
    expect(screen.getByText("Reconnecting…")).toBeTruthy();
  });

  it("does not poll while the portrait reading view is active", async () => {
    const fetch = vi.fn().mockResolvedValue(response(result));
    vi.stubGlobal("fetch", fetch);
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    render(<LivePollResults slug="ep005-green-pr" />);
    await act(async () => vi.advanceTimersByTimeAsync(6000));
    expect(fetch).not.toHaveBeenCalled();
  });
});
