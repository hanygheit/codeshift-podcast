import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { EpisodeLivePollPanel } from "@/components/episode-live-poll-panel";
import ep005Polls from "@/content/polls/ep005";

const api = vi.hoisted(() => ({ read: vi.fn(), action: vi.fn() }));
vi.mock("@/lib/episode-live-poll-client", () => ({
  fetchLivePoll: api.read,
  livePollAction: api.action,
}));
vi.mock("qrcode", () => ({ default: { toDataURL: async () => "data:image/png;base64,test" } }));

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  });
  api.action.mockReset();
  api.read.mockReset();
  api.read.mockImplementation(async (_episode: string, id: string, mode?: string) => ({
    poll: {
      id,
      title: "Test",
      question: "Choose",
      multiSelect: true,
      hasAnswers: true,
      compareWith: "round-1",
      options: [
        { id: "a", label: "Choice A" },
        { id: "b", label: "Choice B" },
      ],
    },
    state: { status: "open", revealed: false, liveEnded: false },
    ended: true,
    ...(mode === "results"
      ? {
          results:
            id === "round-1"
              ? {
                  total: 10,
                  exactCorrectPercent: 20,
                  options: [
                    { id: "a", count: 2, percent: 20 },
                    { id: "b", count: 4, percent: 40 },
                  ],
                }
              : {
                  total: 10,
                  exactCorrectPercent: 50,
                  options: [
                    { id: "a", count: 6, percent: 60 },
                    { id: "b", count: 3, percent: 30 },
                  ],
                },
        }
      : {}),
    ...(mode === "answers"
      ? {
          answers: {
            correctOptionIds: ["a"],
            explanations: { a: "Explanation A", b: "Explanation B" },
            highlightLines: { a: [1] },
            bonus: ["Bonus"],
          },
        }
      : {}),
  }));
  api.action.mockImplementation(
    async (_episode: string, _poll: string, action: string, extra: { pin: string }) => {
      if (action === "verify-pin" && extra.pin !== "1026") throw new Error("Wrong PIN");
      return {};
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("rejects a wrong host PIN and remembers a correct one", async () => {
  render(<EpisodeLivePollPanel episodeId="ep005" pollId="round-2" />);
  fireEvent.click(screen.getByText("🔑 Host"));
  fireEvent.change(screen.getByLabelText("Host PIN"), { target: { value: "0000" } });
  fireEvent.click(screen.getByText("Unlock"));
  await screen.findByText("Wrong PIN");
  fireEvent.change(screen.getByLabelText("Host PIN"), { target: { value: "1026" } });
  fireEvent.click(screen.getByText("Unlock"));
  await screen.findByText("🔑 Host ✓");
  expect(window.sessionStorage.getItem("codeshift-host-pin")).toBe("1026");
});

it("compares rounds and reveals one answer at a time after the live", async () => {
  render(<EpisodeLivePollPanel episodeId="ep004" pollId="round-2" />);
  fireEvent.click(await screen.findByText("⚖️ Before vs After"));
  await screen.findByText(/All correct: 20% → 50%/);
  expect(screen.getByText("20% → 60% ▲ +40%")).toBeTruthy();
  expect(screen.getByText("40% → 30% ▼ −10%")).toBeTruthy();
  fireEvent.click(screen.getByText("🔓 Reveal answers"));
  await screen.findByText("Reveal next answer");
  expect(screen.queryByText("Explanation A")).toBeNull();
  fireEvent.click(screen.getByText("Reveal next answer"));
  await waitFor(() => expect(screen.getByText("Explanation A")).toBeTruthy());
  expect(screen.queryByText("Explanation B")).toBeNull();
});

it("omits choices already drawn on the slide but keeps them in results", async () => {
  render(<EpisodeLivePollPanel episodeId="ep003" pollId="round-2" overlay optionsDrawnOnSlide />);
  await screen.findByAltText("Scan to vote");
  await act(async () => fireEvent.click(await screen.findByText("📊 Show results")));
  await screen.findByText("Choice A");
  await act(async () => fireEvent.click(screen.getByText("Question")));
  expect(screen.queryByText("Choice A")).toBeNull();
  expect(screen.getByRole("link", { name: "/vote/ep003/round-2" })).toBeInTheDocument();
});

it("reveals EP005 answers one at a time through the reveal results control", async () => {
  const { presentation } = ep005Polls.find((poll) => poll.id === "spot-the-bugs-r2")!;
  const read = api.read.getMockImplementation()!;
  api.read.mockImplementation(async (...args: Parameters<typeof read>) => {
    const snapshot = await read(...args);
    return { ...snapshot, poll: { ...snapshot.poll, presentation } };
  });
  render(<EpisodeLivePollPanel episodeId="ep005" pollId="round-2" />);
  fireEvent.click(await screen.findByText("🔓 Reveal results"));
  expect(screen.queryByText("📊 Show results")).toBeNull();
  expect(screen.queryByText("⚖️ Before vs After")).toBeNull();
  await screen.findByText("Reveal next answer");
  expect(api.read).toHaveBeenCalledWith("ep005", "round-2", "answers", "");
  expect(screen.queryByText("Explanation A")).toBeNull();
  fireEvent.click(screen.getByText("Reveal next answer"));
  await screen.findByText("Explanation A");
  expect(screen.queryByText("Explanation B")).toBeNull();
});

it("keeps the QR available if the backend disconnects after opening", async () => {
  api.read.mockResolvedValueOnce({
    poll: {
      id: "round-1",
      title: "Test",
      question: "Choose",
      multiSelect: true,
      hasAnswers: true,
      options: [{ id: "a", label: "Choice A" }],
    },
    state: { status: "closed_preview", revealed: false, liveEnded: false },
    ended: false,
  });
  api.read.mockRejectedValue(new Error("disconnected"));
  api.action.mockImplementation(async (_episode: string, _poll: string, action: string) =>
    action === "open" ? { state: { status: "open", revealed: false, liveEnded: false } } : {},
  );
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  render(<EpisodeLivePollPanel episodeId="ep005" pollId="round-1" />);
  await screen.findByText("🐞 Voting opens soon…");
  fireEvent.click(screen.getByText("🔑 Host"));
  fireEvent.change(screen.getByLabelText("Host PIN"), { target: { value: "1026" } });
  fireEvent.click(screen.getByText("Unlock"));
  fireEvent.click(await screen.findByText("▶ Open voting"));
  await screen.findByText("Results reconnecting…");
  expect(screen.getByAltText("Scan to vote")).toBeTruthy();
  consoleError.mockRestore();
});
