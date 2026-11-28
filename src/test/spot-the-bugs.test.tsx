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

const makeFrame = (host = true, opening = false) => ({
  hostAuthorized: host,
  poll: {
    id: opening ? "1" : "2",
    slug: opening ? "ep005-spot-the-bugs" : "ep005-spot-the-bugs-final",
    episodeNumber: 5,
    title: "Spot the Bugs",
    question: "Select all",
    options: BUG_OPTIONS.map((option) => ({ ...option, description: "" })),
    status: "live",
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
});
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
    expect(screen.queryByRole("button")).toBeNull();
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
    expect(screen.queryByRole("button")).toBeNull();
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
});
