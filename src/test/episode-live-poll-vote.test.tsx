import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { EpisodeLivePollVote } from "@/components/episode-live-poll-vote";

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url, init?: RequestInit) => {
      if (init?.method === "POST") {
        const body = JSON.parse(String(init.body)) as { optionIds: string[] };
        return Response.json({ optionIds: body.optionIds });
      }
      return Response.json({
        poll: {
          id: "round-1",
          title: "Test",
          question: "Choose",
          multiSelect: true,
          options: [
            { id: "a", label: "A" },
            { id: "b", label: "B" },
          ],
        },
        state: { status: "open", revealed: false, liveEnded: false },
        ended: false,
      });
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("locks a multi-select vote on this device and does not submit it again after reload", async () => {
  const first = render(<EpisodeLivePollVote episodeId="ep005" pollId="round-1" />);
  fireEvent.click(await screen.findByLabelText("A"));
  fireEvent.click(screen.getByLabelText("B"));
  fireEvent.click(screen.getByRole("button", { name: "Lock in my answers" }));
  await screen.findByText("✅ Locked in! Watch the screen 👀");
  expect(window.localStorage.getItem("codeshift-vote:ep005:round-1")).toBe('["a","b"]');
  first.unmount();
  render(<EpisodeLivePollVote episodeId="ep005" pollId="round-1" />);
  await screen.findByText("✅ Locked in! Watch the screen 👀");
  expect(screen.queryByRole("button", { name: "Lock in my answers" })).toBeNull();
  await waitFor(() =>
    expect(vi.mocked(fetch).mock.calls.filter(([, init]) => init?.method === "POST")).toHaveLength(
      1,
    ),
  );
});
