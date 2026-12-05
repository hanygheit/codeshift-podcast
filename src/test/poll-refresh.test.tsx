import { act, cleanup, render, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  EpisodeLivePollPanel,
  IDLE_REFRESH_MS,
  LIVE_REFRESH_MS,
} from "@/components/episode-live-poll-panel";
import { EpisodeLivePollVote, VOTE_REFRESH_MS } from "@/components/episode-live-poll-vote";
import { useVisibleInterval } from "@/lib/use-visible-interval";

const api = vi.hoisted(() => ({ read: vi.fn(), action: vi.fn(), status: "open" }));
vi.mock("@/lib/episode-live-poll-client", () => ({
  fetchLivePoll: api.read,
  livePollAction: api.action,
}));
vi.mock("qrcode", () => ({ default: { toDataURL: async () => "data:image/png;base64,test" } }));

let visibility: DocumentVisibilityState = "visible";
function setVisibility(next: DocumentVisibilityState) {
  visibility = next;
  document.dispatchEvent(new Event("visibilitychange"));
}

beforeEach(() => {
  vi.useFakeTimers();
  visibility = "visible";
  vi.spyOn(document, "visibilityState", "get").mockImplementation(() => visibility);
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  });
  vi.stubGlobal("sessionStorage", { getItem: () => null, setItem: () => {} });
  api.status = "open";
  api.read.mockReset();
  api.read.mockImplementation(async (_episode: string, id: string) => ({
    poll: {
      id,
      title: "Test",
      question: "Choose",
      multiSelect: false,
      hasAnswers: false,
      options: [{ id: "a", label: "Choice A" }],
    },
    state: { status: api.status, revealed: false, liveEnded: false },
    ended: false,
  }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("useVisibleInterval", () => {
  it("runs now and on schedule, pauses while hidden and resumes immediately", async () => {
    const callback = vi.fn();
    renderHook(() => useVisibleInterval(callback, 1000));
    expect(callback).toHaveBeenCalledTimes(1);
    await act(async () => vi.advanceTimersByTimeAsync(3000));
    expect(callback).toHaveBeenCalledTimes(4);
    act(() => setVisibility("hidden"));
    await act(async () => vi.advanceTimersByTimeAsync(60_000));
    expect(callback).toHaveBeenCalledTimes(4);
    act(() => setVisibility("visible"));
    expect(callback).toHaveBeenCalledTimes(5);
  });

  it("reschedules without an extra call when only the delay changes, and stops on null", async () => {
    const callback = vi.fn();
    const hook = renderHook(({ delay }) => useVisibleInterval(callback, delay), {
      initialProps: { delay: 1000 as number | null },
    });
    hook.rerender({ delay: 5000 });
    expect(callback).toHaveBeenCalledTimes(1);
    await act(async () => vi.advanceTimersByTimeAsync(4999));
    expect(callback).toHaveBeenCalledTimes(1);
    await act(async () => vi.advanceTimersByTimeAsync(1));
    expect(callback).toHaveBeenCalledTimes(2);
    hook.rerender({ delay: null });
    await act(async () => vi.advanceTimersByTimeAsync(60_000));
    expect(callback).toHaveBeenCalledTimes(2);
  });
});

describe("poll refresh cadence", () => {
  it("refreshes an open poll at the live interval", async () => {
    render(<EpisodeLivePollPanel episodeId="ep005" pollId="round-1" />);
    await act(async () => vi.advanceTimersByTimeAsync(0));
    const initial = api.read.mock.calls.length;
    await act(async () => vi.advanceTimersByTimeAsync(LIVE_REFRESH_MS * 3));
    expect(api.read.mock.calls.length - initial).toBe(3);
  });

  it("refreshes a closed poll only at the idle interval, and not while hidden", async () => {
    api.status = "closed_preview";
    render(<EpisodeLivePollPanel episodeId="ep005" pollId="round-1" />);
    await act(async () => vi.advanceTimersByTimeAsync(0));
    const initial = api.read.mock.calls.length;
    await act(async () => vi.advanceTimersByTimeAsync(IDLE_REFRESH_MS - 1));
    expect(api.read.mock.calls.length).toBe(initial);
    await act(async () => vi.advanceTimersByTimeAsync(1));
    expect(api.read.mock.calls.length).toBe(initial + 1);
    act(() => setVisibility("hidden"));
    await act(async () => vi.advanceTimersByTimeAsync(IDLE_REFRESH_MS * 4));
    expect(api.read.mock.calls.length).toBe(initial + 1);
  });

  it("stops checking a voter's page once their vote is locked in", async () => {
    window.localStorage.setItem("codeshift-vote:ep005:round-1", '["a"]');
    render(<EpisodeLivePollVote episodeId="ep005" pollId="round-1" />);
    await act(async () => vi.advanceTimersByTimeAsync(0));
    expect(api.read).toHaveBeenCalledTimes(1);
    await act(async () => vi.advanceTimersByTimeAsync(VOTE_REFRESH_MS * 10));
    expect(api.read).toHaveBeenCalledTimes(1);
  });

  it("checks a voter's page at the vote interval until they vote", async () => {
    render(<EpisodeLivePollVote episodeId="ep005" pollId="round-1" />);
    await act(async () => vi.advanceTimersByTimeAsync(0));
    await act(async () => vi.advanceTimersByTimeAsync(VOTE_REFRESH_MS * 2));
    expect(api.read).toHaveBeenCalledTimes(3);
  });
});
