import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SpotTheBugsResults } from "@/components/deck/spot-the-bugs-results";
import {
  SpotTheBugsReadingAnswers,
  SpotTheBugsReadingCode,
} from "@/components/deck/spot-the-bugs-reading";
import { BUG_CODE, BUG_OPTIONS } from "@/content/ep005-bug-challenge";
import { EP005 } from "@/content/ep005";
import { buildDeck } from "@/lib/deck-model";

const makeFrame = (
  host = true,
  opening = false,
  status: "draft" | "live" | "closed" = "live",
  seconds = 900,
) => {
  const timestamp = Date.now();
  return {
    hostAuthorized: host,
    serverNow: new Date(timestamp).toISOString(),
    poll: {
      id: opening ? "1" : "2",
      slug: opening ? "ep005-spot-the-bugs" : "ep005-spot-the-bugs-final",
      episodeNumber: 5,
      title: "Spot the Bugs",
      question: "Select all",
      options: BUG_OPTIONS.map((option) => ({ ...option, description: "" })),
      status,
      windowMinutes: 15,
      closesAt: status === "draft" ? null : new Date(timestamp + seconds * 1000).toISOString(),
      resultsRevealed: false,
      allowMultiple: true,
      ...(host ? { correctOptionIds: ["b", "c", "d", "e"] } : {}),
    },
    total: 100,
    exactCorrectPercent: opening ? 12 : 54,
    results: BUG_OPTIONS.map((option) => ({
      optionId: option.id,
      count: opening ? 20 : 60,
      percent: opening ? 20 : 60,
    })),
  };
};
const reply = (body: object, status = 200) =>
  ({ ok: status === 200, status, json: async () => body }) as Response;
const flush = async () => {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
};
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Spot the Bugs presentation", () => {
  it("keeps 21 slides and the exact numbered code in both static decks without answer spoilers", () => {
    const slides = buildDeck(EP005);
    expect(slides).toHaveLength(21);
    expect(slides.findIndex((slide) => slide.id === "poll-spot-the-bugs")).toBe(3);
    expect(slides.findIndex((slide) => slide.id === "poll-spot-the-bugs-final")).toBe(
      slides.findIndex((slide) => slide.id === "owasp-which-list") + 1,
    );
    for (const slide of slides.filter((item) => item.id.startsWith("poll-spot"))) {
      const texts = slide.nodes.filter((node) => node.kind === "text");
      for (let index = 0; index < 16; index++) {
        const line = texts.filter((node) => node.x < 1240 && node.y === 350 + index * 34);
        expect(line[0]?.lines.join("")).toBe(String(index + 1).padStart(2, "0"));
        const actual = line
          .slice(1)
          .map((node) => node.lines.join(""))
          .join("");
        expect(actual.replace(/\s/g, "")).toBe(BUG_CODE[index]?.replace(/\s/g, ""));
      }
      expect(texts.map((node) => node.lines.join(" ")).join("\n")).not.toContain("Decoy");
    }
  });

  it("never renders presenter controls or answer explanations for a viewer", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply(makeFrame(false))));
    render(
      <SpotTheBugsResults slug="ep005-spot-the-bugs-final" compareWith="ep005-spot-the-bugs" />,
    );
    await flush();
    expect(screen.queryByRole("button")).toBeNull();
    fireEvent.keyDown(window, { key: "3" });
    expect(screen.queryByText(/this query is parameterized/)).toBeNull();
  });

  it("round one never renders comparison or reveal controls, even for a host", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply(makeFrame())));
    render(<SpotTheBugsResults slug="ep005-spot-the-bugs" />);
    await flush();
    expect(screen.queryByRole("button", { name: /Reveal/ })).toBeNull();
    expect(screen.getByRole("timer", { name: "Voting time remaining: 15:00" })).toBeTruthy();
    expect(screen.getByText("🔥 100 engineers voted")).toBeTruthy();
  });

  it("shows host bars and opening-round ghost markers without reveal controls", async () => {
    const fetch = vi.fn((url: string, init?: RequestInit) =>
      Promise.resolve(
        reply(
          init?.method === "POST"
            ? { poll: { results_revealed: true } }
            : makeFrame(true, url.includes("slug=ep005-spot-the-bugs&")),
        ),
      ),
    );
    vi.stubGlobal("fetch", fetch);
    render(
      <SpotTheBugsResults slug="ep005-spot-the-bugs-final" compareWith="ep005-spot-the-bugs" />,
    );
    await flush();
    expect(screen.getAllByText("60%")).toHaveLength(6);
    expect(screen.getAllByLabelText("Round 1: 20%")).toHaveLength(6);
    expect(screen.queryByRole("button", { name: /Reveal/ })).toBeNull();
    expect(screen.getByRole("button", { name: /Close now/ })).toBeTruthy();
    expect(screen.queryByText(/this query is parameterized/)).toBeNull();
  });

  it("keeps the static slide usable when live results fail", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<SpotTheBugsResults slug="ep005-spot-the-bugs" />);
    await flush();
    expect(screen.getByText("Results reconnecting…")).toBeTruthy();
    expect(screen.getByText(/SQL injection through the sort parameter/)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("provides numbered code and a collapsed spoiler divider for round two reading", () => {
    render(
      <>
        <SpotTheBugsReadingCode />
        <SpotTheBugsReadingAnswers />
      </>,
    );
    expect(
      screen.getByLabelText("Bug challenge code").querySelector("code")?.textContent,
    ).toContain("01  // GET /orders/{orderId}/summary?sort={field}   [requires login]");
    expect(screen.getByRole("img", { name: /Permanent QR/ })).toBeTruthy();
    expect(screen.getByText("Spoiler: answers").closest("details")?.open).toBe(false);
  });

  it("opens, extends and closes the server window with host shortcuts, and confirms rehearsal resets", async () => {
    let current = makeFrame(true, false, "draft");
    const fetch = vi.fn((_: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        const operation = JSON.parse(init.body as string).operation;
        current = makeFrame(
          true,
          false,
          operation === "reset-window" ? "draft" : operation === "close-window" ? "closed" : "live",
          operation === "extend-window" ? 1020 : 900,
        );
      }
      return Promise.resolve(reply(current));
    });
    vi.stubGlobal("fetch", fetch);
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    render(<SpotTheBugsResults slug="ep005-spot-the-bugs" />);
    await flush();
    expect(screen.getByText("🐞 Voting opens soon…")).toBeTruthy();
    expect(screen.queryByRole("img", { name: "Scan to vote" })).toBeNull();
    fireEvent.keyDown(window, { key: "o" });
    await flush();
    expect(screen.getByRole("img", { name: "Scan to vote" })).toBeTruthy();
    expect(screen.getByRole("timer", { name: "Voting time remaining: 15:00" })).toBeTruthy();
    fireEvent.keyDown(window, { key: "+" });
    await flush();
    expect(screen.getByRole("timer", { name: "Voting time remaining: 17:00" })).toBeTruthy();
    fireEvent.keyDown(window, { key: "c" });
    await flush();
    expect(screen.queryByRole("img", { name: "Scan to vote" })).toBeNull();
    expect(screen.getByText("Voting closed. Watch the screen 👀")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Reset window/ }));
    expect(confirm).toHaveBeenCalledOnce();
    expect(fetch.mock.calls.filter(([, init]) => init?.method === "POST")).toHaveLength(3);
    confirm.mockReturnValue(true);
    fireEvent.click(screen.getByRole("button", { name: /Reset window/ }));
    await flush();
    expect(screen.getByText("🐞 Voting opens soon…")).toBeTruthy();
    confirm.mockRestore();
  });

  it("resumes the remaining server time on reload despite a skewed presenter clock, then hides QR at zero", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-28T17:00:00Z"));
    const serverOffset = 120_000;
    const deadline = Date.now() + serverOffset + 59_000;
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve(
          reply({
            ...makeFrame(),
            serverNow: new Date(Date.now() + serverOffset).toISOString(),
            poll: { ...makeFrame().poll, closesAt: new Date(deadline).toISOString() },
          }),
        ),
      ),
    );
    const first = render(<SpotTheBugsResults slug="ep005-spot-the-bugs" />);
    await flush();
    expect(screen.getByRole("timer", { name: "Voting time remaining: 00:59" })).toBeTruthy();
    expect(screen.getByText("⏳ Last minute to vote!")).toBeTruthy();
    first.unmount();
    render(<SpotTheBugsResults slug="ep005-spot-the-bugs" />);
    await flush();
    expect(screen.getByRole("timer", { name: "Voting time remaining: 00:59" })).toBeTruthy();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(59_000);
    });
    expect(screen.queryByRole("img", { name: "Scan to vote" })).toBeNull();
    expect(screen.getByText("Voting closed. Watch the screen 👀")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Close now/ })).toBeNull();
  });

  it("shows paired final results and reveals answers incrementally only after the host reveals", async () => {
    const fetch = vi.fn((url: string, init?: RequestInit) =>
      Promise.resolve(
        reply(
          init?.method === "POST"
            ? { ok: true }
            : makeFrame(true, url.includes("slug=ep005-spot-the-bugs&"), "closed"),
        ),
      ),
    );
    vi.stubGlobal("fetch", fetch);
    render(
      <SpotTheBugsResults slug="ep005-spot-the-bugs-final" compareWith="ep005-spot-the-bugs" />,
    );
    await flush();
    expect(screen.queryByText(/this query is parameterized/)).toBeNull();
    fireEvent.keyDown(window, { key: "2" });
    await flush();
    expect(screen.getByText("% of voters who got ALL 4 right")).toBeTruthy();
    expect(screen.getByText("12% → 54%")).toBeTruthy();
    expect(screen.getAllByLabelText("Round 1 20%; Round 2 60%")).toHaveLength(6);
    fireEvent.keyDown(window, { key: "3" });
    await flush();
    expect(
      fetch.mock.calls.some(
        ([, init]) =>
          init?.body ===
          JSON.stringify({
            operation: "reveal",
            slug: "ep005-spot-the-bugs-final",
          }),
      ),
    ).toBe(true);
    expect(screen.queryByText(/this query is parameterized/)).toBeNull();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText(/this query is parameterized/)).toBeTruthy();
    expect(screen.getByLabelText("Highlighted code line 8")).toBeTruthy();
    for (let index = 0; index < 6; index++) fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText(/Least privilege: app_admin/)).toBeTruthy();
    expect(fireEvent.keyDown(window, { key: "ArrowRight" })).toBe(true);
  });
});
