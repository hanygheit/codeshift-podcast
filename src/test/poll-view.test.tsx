import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PollView, type PollResponse } from "@/components/poll-view";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));

const poll = {
  id: "spot-bugs",
  slug: "ep005-spot-bugs",
  episodeNumber: 5,
  title: "Spot the Bugs",
  question: "Which lines contain bugs?",
  options: [
    { id: "a", label: "Line A", description: "First line" },
    { id: "b", label: "Line B", description: "Second line" },
    { id: "c", label: "Line C", description: "Third line" },
  ],
  status: "live" as const,
  resultsRevealed: false,
  allowMultiple: true,
  correctOptionIds: ["a", "c"],
};
const response = (body: object, status = 200) =>
  ({ ok: status < 400, status, json: async () => body }) as Response;
async function flush() {
  await act(async () => {
    await Promise.resolve();
  });
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("multi-select voter UI", () => {
  it("switches to the closed-window message and removes voting controls after a server refresh", async () => {
    const fetch = vi.fn().mockResolvedValue(
      response({
        poll: {
          ...poll,
          windowMinutes: 15,
          closesAt: new Date(Date.now() + 1000).toISOString(),
        },
      }),
    );
    vi.stubGlobal("fetch", fetch);
    render(<PollView />);
    await flush();
    expect(screen.getByRole("button", { name: "Submit my answers" })).toBeTruthy();
    fetch.mockResolvedValue(response({ poll: { ...poll, status: "closed" } }));
    await act(async () => vi.advanceTimersByTimeAsync(4000));
    expect(screen.getByText("Voting closed. Watch the screen 👀")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Submit my answers" })).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("requires a nonempty selection and sends exactly the selected optionIds", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response({ poll }))
      .mockResolvedValueOnce(response({ poll, myVotes: ["a", "c"] }))
      .mockResolvedValue(response({ poll, myVotes: ["a", "c"] }));
    vi.stubGlobal("fetch", fetch);
    render(<PollView />);
    await flush();
    const button = screen.getByRole("button", { name: "Submit my answers" });
    expect(button).toBeDisabled();
    fireEvent.submit(button.closest("form")!);
    expect(fetch).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("checkbox", { name: /Line A/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Line B/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Line B/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Line C/ }));
    fireEvent.click(button);
    await flush();
    expect(JSON.parse(fetch.mock.calls[1]![1].body)).toEqual({
      operation: "vote",
      slug: poll.slug,
      optionIds: ["a", "c"],
    });
    expect(screen.getByRole("status")).toHaveTextContent("✅ Locked in! Watch the screen");
    expect(screen.queryByRole("button", { name: "Submit my answers" })).toBeNull();
    screen.getAllByRole("checkbox").forEach((input) => expect(input).toBeDisabled());
    fireEvent.click(screen.getByRole("checkbox", { name: /Line B/ }));
    expect(screen.getByRole("checkbox", { name: /Line A/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Line B/ })).not.toBeChecked();
  });

  it("restores submitted choices and remains locked across refreshes", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response({ poll, myVotes: ["b"] }))
      .mockResolvedValue(response({ poll }));
    vi.stubGlobal("fetch", fetch);
    render(<PollView />);
    await flush();
    await act(async () => vi.advanceTimersByTimeAsync(4000));
    expect(screen.getByRole("checkbox", { name: /Line B/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Line B/ })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Locked in!");
  });

  it("preserves unsent choices on refresh and failed submission, allowing retry", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response({ poll }))
      .mockResolvedValueOnce(response({ poll }))
      .mockResolvedValueOnce(response({ error: "Try again" }, 429))
      .mockResolvedValue(response({ poll, myVotes: ["c"] }));
    vi.stubGlobal("fetch", fetch);
    render(<PollView />);
    await flush();
    fireEvent.click(screen.getByRole("checkbox", { name: /Line C/ }));
    await act(async () => vi.advanceTimersByTimeAsync(4000));
    expect(screen.getByRole("checkbox", { name: /Line C/ })).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Submit my answers" }));
    await flush();
    expect(screen.getByRole("alert")).toHaveTextContent("Try again");
    expect(screen.getByRole("checkbox", { name: /Line C/ })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Submit my answers" }));
    await flush();
    expect(screen.getByRole("status")).toHaveTextContent("Locked in!");
  });

  it("uses the original locked choices for an alreadyVoted response", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response({ poll }))
      .mockResolvedValue(response({ poll, alreadyVoted: true, myVotes: ["b"] }));
    vi.stubGlobal("fetch", fetch);
    render(<PollView />);
    await flush();
    fireEvent.click(screen.getByRole("checkbox", { name: /Line A/ }));
    fireEvent.click(screen.getByRole("button", { name: "Submit my answers" }));
    await flush();
    expect(screen.getByRole("checkbox", { name: /Line B/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Line A/ })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Line B/ })).toBeDisabled();
  });

  it.each([false, true])("never hints at answers before reveal (hostMode=%s)", async (hostMode) => {
    const data: PollResponse = {
      poll,
      hostAuthorized: true,
      exactCorrectPercent: 42,
      total: 4,
      results: [{ optionId: "a", count: 3, percent: 75 }],
    };
    const fetch = vi.fn().mockResolvedValue(response(data));
    vi.stubGlobal("fetch", fetch);
    render(<PollView hostMode={hostMode} />);
    await flush();
    expect(screen.queryByText(/CORRECT/)).toBeNull();
    expect(screen.queryByText(/exactly the correct answers/)).toBeNull();
    fetch.mockResolvedValue(response({ ...data, poll: { ...poll, resultsRevealed: true } }));
    await act(async () => vi.advanceTimersByTimeAsync(4000));
    expect(screen.getAllByText("CORRECT")).toHaveLength(2);
    expect(screen.getByText("42% selected exactly the correct answers")).toBeTruthy();
    expect(screen.getByText("4 voters")).toBeTruthy();
  });
});

describe("legacy single-choice voter UI", () => {
  it("keeps radios, optionId payload and editable live votes", async () => {
    const single = { ...poll, allowMultiple: undefined, correctOptionIds: undefined };
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response({ poll: single }))
      .mockResolvedValue(response({ poll: single, myVote: "a" }));
    vi.stubGlobal("fetch", fetch);
    render(<PollView />);
    await flush();
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.getByRole("button", { name: "Vote" })).toBeDisabled();
    fireEvent.click(screen.getByRole("radio", { name: /Line A/ }));
    fireEvent.click(screen.getByRole("button", { name: "Vote" }));
    await flush();
    expect(JSON.parse(fetch.mock.calls[1]![1].body)).toEqual({
      operation: "vote",
      slug: poll.slug,
      optionId: "a",
    });
    expect(screen.getByRole("radio", { name: /Line A/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Update my vote" })).toBeEnabled();
    expect(screen.getByRole("status")).toHaveTextContent(
      "You can change it while the poll is live.",
    );
  });

  it("keeps open poll final votes and the single vote count label", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        response({
          poll: { ...poll, allowMultiple: undefined, status: "open" },
          myVote: "a",
          total: 1,
          results: [{ optionId: "a", count: 1, percent: 100 }],
        }),
      ),
    );
    render(<PollView />);
    await flush();
    expect(screen.getByRole("radio", { name: /Line A/ })).toBeDisabled();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("1 vote")).toBeTruthy();
  });
});
