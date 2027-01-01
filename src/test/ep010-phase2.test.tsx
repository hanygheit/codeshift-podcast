import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { EP010 } from "@/content/ep010";
import {
  CAREER_PROFILES,
  HOST_INPUTS,
  STARTING_100_HOUR_PLANS,
  categories,
  categoryKeys,
  competencies,
  levels,
  milestones,
  rankGaps,
  rebalanceHours,
  recommend,
  roles,
  startingRole,
  type Depths,
} from "@/content/ep010-careers";
import { searchEpisodes } from "@/components/deck/ep010/tools";
import Lab from "@/components/deck/ep010/lab";
import { buildDeck } from "@/lib/deck-model";
import { EPISODES } from "@/content/episodes";
import { architecture } from "@/content/ep010-exercises";
import { SlideFrame } from "@/components/deck/deck-slides";

const stored = new Map<string, string>();
const mockStorage = {
  getItem: (key: string) => stored.get(key) ?? null,
  setItem: (key: string, value: string) => stored.set(key, String(value)),
  removeItem: (key: string) => stored.delete(key),
  clear: () => stored.clear(),
};

beforeEach(() => {
  Object.defineProperty(window, "localStorage", { configurable: true, value: mockStorage });
});

afterEach(() => {
  cleanup();
  mockStorage.clear();
  vi.restoreAllMocks();
});

const total = (plan: Record<string, number>) => Object.values(plan).reduce((a, b) => a + b, 0);

describe("EP010 recommendations and interactive tools", () => {
  it("ranks only positive competency gaps, with stable ordering for ties", () => {
    const target = CAREER_PROFILES["Technical lead"];
    expect(rankGaps(target, target)).toEqual([]);
    const current = Object.fromEntries(competencies.map(([key]) => [key, 0])) as Depths;
    expect(rankGaps(current, target).map(({ id, weight }) => [id, weight])).toEqual([
      ["cs", 16],
      ["programming", 16],
      ["backend", 16],
    ]);
  });

  it("preserves exactly 100 whole hours when any level, role, focus or adjustment is selected", () => {
    for (const level of levels) {
      for (const role of roles) {
        for (const focus of categoryKeys) {
          const plan = recommend(level, role, focus, CAREER_PROFILES[startingRole[level]]);
          expect(total(plan)).toBe(100);
          expect(Object.values(plan).every(Number.isInteger)).toBe(true);
        }
      }
    }
    const base = STARTING_100_HOUR_PLANS["Mid-level developer"];
    for (const amount of [0, 1, 73, 99, 100]) {
      const next = rebalanceHours(base, "project", amount);
      expect(next.project).toBe(amount);
      expect(total(next)).toBe(100);
      expect(Object.values(next).every(Number.isInteger)).toBe(true);
    }
    expect(total(rebalanceHours(base, "project", 0))).toBe(100);
    expect(() => rebalanceHours(base, "project", Number.NaN)).toThrow(RangeError);
  });

  it("creates complete milestones, including a partial final week", () => {
    const plan = STARTING_100_HOUR_PLANS["Junior developer"];
    for (const weekly of [1, 3, 8, 16, 30, 100]) {
      const schedule = milestones(plan, weekly);
      expect(schedule).toHaveLength(Math.ceil(100 / weekly));
      expect(
        schedule.reduce((n, week) => n + week.reduce((a, entry) => a + entry.hours, 0), 0),
      ).toBe(100);
      expect(schedule.at(-1)!.reduce((a, entry) => a + entry.hours, 0)).toBe(
        100 % weekly || weekly,
      );
    }
    expect(() => milestones(plan, 0)).toThrow(RangeError);
  });

  it("keeps both host drafts undisclosed until individually confirmed", () => {
    expect(Object.values(HOST_INPUTS).every((host) => !host.confirmed)).toBe(true);
    expect(
      Object.values(HOST_INPUTS).every((host) => !host.usefulTool && !host.overratedTool),
    ).toBe(true);
    for (const host of Object.values(HOST_INPUTS)) expect(total(host.plan)).toBe(100);
  });

  it("searches archived episode passages but only uses exact, disclosed prepared answers", () => {
    const credentials = searchEpisodes("What did you say about production credentials for agents?");
    expect(credentials.prepared?.answer).toContain("short-lived, task-scoped tokens");
    expect(credentials.prepared?.episode).toBe("ep005");
    expect(credentials.results.some((result) => result.episode === "ep005")).toBe(true);

    const unsupported = searchEpisodes("What is the best laptop for programming?");
    expect(unsupported.prepared?.answer).toContain("do not cover laptop recommendations");
    expect(unsupported.prepared?.episode).toBeUndefined();
    expect(searchEpisodes("best laptop").prepared).toBeUndefined();
    const validSlides = new Map(
      EPISODES.map((episode) => [episode.id, new Set(buildDeck(episode).map((slide) => slide.id))]),
    );
    expect(architecture.map(([title]) => title)).toEqual([
      "Retrieve",
      "Construct context",
      "Generate with an LLM",
      "Evaluate",
      "Security boundaries",
      "Observe",
    ]);
    for (const result of credentials.results)
      expect(validSlides.get(result.episode)?.has(result.slide)).toBe(true);
  });

  it("reveals the EP002 time-capsule example only at its assigned live step", () => {
    const slide = buildDeck(EP010).find((item) => item.id === "time-capsule")!;
    const first = render(<SlideFrame ep={EP010} slide={slide} index={2} total={38} step={0} />);
    expect(within(first.container).getByText("EP001 · Still valid")).toBeInTheDocument();
    const hasText = (fragment: string) =>
      [...first.container.querySelectorAll("text")].some((node) =>
        node.textContent?.includes(fragment),
      );
    expect(hasText("Reconsider")).toBe(false);
    first.rerender(<SlideFrame ep={EP010} slide={slide} index={2} total={38} step={1} />);
    expect(hasText("Reconsider")).toBe(true);
    expect(slide.nodes.some((node) => node.step !== undefined)).toBe(true);
    expect(slide.nodes.every((node) => node.step === undefined || node.step <= 2)).toBe(true);
  });

  it("assigns every required timed sequence and exactly one slide to each lab", () => {
    const deck = buildDeck(EP010);
    const requiredSteps = [
      "hired-to-do",
      "time-capsule",
      "timeline-2026",
      "value-chain",
      "software-factory",
      "defend-solution",
      "guess-answers",
      "host-plans",
    ];
    for (const id of requiredSteps)
      expect(
        deck.find((slide) => slide.id === id)!.nodes.some((node) => node.step !== undefined),
      ).toBe(true);
    expect(deck.flatMap((slide) => (slide.labId ? [slide.labId] : [])).sort()).toEqual([
      "ask-codeshift",
      "career-decisions",
      "comb-builder",
      "defend-solution",
      "next-100-hours",
    ]);
  });

  it("shows career decision trade-offs on selection and persists a resettable local choice", () => {
    const view = render(<Lab id="career-decisions" reading />);
    const panel = within(view.container);
    expect(panel.getByText(/No option is universally right/)).toBeInTheDocument();
    expect(panel.queryByText(/Gain:/)).not.toBeInTheDocument();
    fireEvent.click(panel.getByRole("button", { name: /Test and debug your project/ }));
    expect(panel.getByRole("status")).toHaveTextContent(
      "Gain: Explain a real failure · Cost: Less time for new tools",
    );
    expect(localStorage.getItem("codeshift:ep010:decisions:1")).toContain("1");
    fireEvent.click(panel.getByRole("button", { name: "Reset" }));
    expect(localStorage.getItem("codeshift:ep010:decisions:1")).toBeNull();
    expect(panel.queryByText(/Gain:/)).not.toBeInTheDocument();
  });

  it("rebudgets the planner exactly and produces 13 weekly milestones at eight hours per week", () => {
    const view = render(<Lab id="next-100-hours" reading />);
    const panel = within(view.container);
    const foundations = panel.getByRole("slider", { name: categories.foundations });
    fireEvent.change(foundations, { target: { value: "100" } });
    const saved = JSON.parse(localStorage.getItem("codeshift:ep010:planner:1")!);
    expect(total(saved.plan)).toBe(100);
    expect(saved.plan.foundations).toBe(100);
    fireEvent.change(panel.getByRole("spinbutton", { name: "Hours per week" }), {
      target: { value: "8" },
    });
    expect(panel.getByText("100 hours · 13 weeks")).toBeInTheDocument();
    expect(panel.getByText("Week 13")).toBeInTheDocument();
  });

  it("keeps personal tools usable and explicitly reports when local storage is blocked", () => {
    vi.spyOn(mockStorage, "getItem").mockImplementation(() => {
      throw new Error("Storage blocked");
    });
    const view = render(<Lab id="comb-builder" reading />);
    expect(within(view.container).getByRole("alert")).toHaveTextContent("Saved data unavailable");
    expect(within(view.container).getByRole("img", { name: /Current depth/ })).toBeInTheDocument();
  });
});
