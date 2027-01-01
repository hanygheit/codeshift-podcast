import { describe, expect, it } from "vitest";
import { EP010 } from "@/content/ep010";
import { EP010_BRIEF } from "@/content/ep010-slides";
import { EP010_NOTES } from "@/content/ep010-notes";
import { EP010_EVIDENCE } from "@/content/ep010-evidence";
import polls from "@/content/polls/ep010";
import { HOST_INPUTS, STARTING_100_HOUR_PLANS } from "@/content/ep010-careers";
import { EPISODES } from "@/content/episodes";
import { buildDeck, type Primitive } from "@/lib/deck-model";

describe("EP010", () => {
  const deck = buildDeck(EP010);

  it("registers the 2027 episode and complete presentation", () => {
    expect(EPISODES[0]).toBe(EP010);
    expect(EP010.scheduledDate).toBe("2027-01-02");
    expect(EP010.youtubeVideoId).toBe("S9jv0GSSDUo");
    expect(EP010.audienceLevels).toEqual([
      "Students",
      "Juniors",
      "Seniors",
      "Tech Leads",
      "Companies",
    ]);
    expect(deck.map((slide) => slide.id)).toEqual([
      "cover",
      ...EP010_BRIEF.map((page) => page.id),
      "resources-1",
      "references",
    ]);
  });

  it("keeps the seven segment minutes at exactly 60", () => {
    const segments = [
      ["cover", "hired-to-do", "time-capsule", "nine-episodes"],
      [
        "timeline-2026",
        "evidence-agents",
        "evidence-platforms",
        "evidence-models",
        "agent-stack",
        "hosts-verdict",
      ],
      [
        "assistant-to-system",
        "agentic-sdlc",
        "value-chain",
        "software-factory",
        "defend-solution",
        "ask-codeshift",
      ],
      [
        "what-differentiates",
        "skill-shapes",
        "comb-engineer",
        "six-to-five",
        "comb-profiles",
        "depth-or-dependency",
        "comb-builder",
        "three-ai-skills",
      ],
      ["job-titles", "guess-the-job-title", "guess-more-titles", "guess-answers", "hiring-check"],
      ["first-25-hours", "host-plans", "next-100-hours", "career-decisions"],
      ["portfolio-2027", "first-steps", "closing"],
    ];
    expect(
      segments.map((ids) => ids.reduce((sum, id) => sum + (EP010_NOTES[id]?.duration ?? 0), 0)),
    ).toEqual([4, 10, 11, 11, 8, 11, 5]);
  });

  it("includes a complete note for every brief slide", () => {
    for (const page of EP010_BRIEF) {
      expect(EP010_NOTES[page.id], page.id).toBeDefined();
      expect(EP010_NOTES[page.id]?.main.length, page.id).toBeGreaterThan(10);
    }
  });

  it("contains exactly one live slide for each EP010 poll", () => {
    expect(polls.map((poll) => poll.id)).toEqual(["guess-the-job-title", "first-25-hours"]);
    for (const poll of polls) {
      const slides = EP010_BRIEF.filter((page) => page.pollId === poll.id);
      expect(slides).toHaveLength(1);
      expect(slides[0]?.entries.map((entry) => entry.title)).toEqual(
        poll.options.map((option) => option.label),
      );
    }
  });

  it("shows each timeline fact and label separately from CodeShift's interpretation", () => {
    const timeline = deck.find((slide) => slide.id === "timeline-2026")!;
    const renderedText = timeline.nodes
      .filter((node): node is Extract<Primitive, { kind: "text" }> => node.kind === "text")
      .map((node) => node.lines.join(" "))
      .join("\n");
    for (const event of EP010_EVIDENCE.filter((item) => item.onAir)) {
      expect(renderedText).toContain(`${event.label} · ${event.fact}`);
      expect(renderedText).toContain(`CodeShift interpretation · ${event.meaning}`);
    }
  });

  it("keeps the EP002 package reference clickable in the time capsule", () => {
    const capsule = deck.find((slide) => slide.id === "time-capsule")!;
    expect(
      capsule.nodes.some(
        (node) =>
          node.kind === "link" && node.url.endsWith("/episodes/ep002/slides?slide=packages"),
      ),
    ).toBe(true);
  });

  it("keeps all plans at 100 hours and each plan in the host draft", () => {
    for (const plan of Object.values(STARTING_100_HOUR_PLANS))
      expect(Object.values(plan).reduce((sum, value) => sum + value, 0)).toBe(100);
    expect(Object.values(HOST_INPUTS.hany.plan).reduce((sum, value) => sum + value, 0)).toBe(100);
    expect(Object.values(HOST_INPUTS.ahmed.plan).reduce((sum, value) => sum + value, 0)).toBe(100);
  });

  it("keeps every primitive inside the 16:9 canvas and poll content left of the overlay", () => {
    for (const slide of deck) {
      const texts = slide.nodes.filter(
        (node): node is Extract<Primitive, { kind: "text" }> =>
          node.kind === "text" && node.lines.length > 0,
      );
      for (const node of slide.nodes) {
        expect.soft(node.x, slide.id).toBeGreaterThanOrEqual(0);
        expect.soft(node.y, slide.id).toBeGreaterThanOrEqual(0);
        expect.soft(node.x + node.width, slide.id).toBeLessThanOrEqual(1920.01);
        if (node.kind !== "text")
          expect.soft(node.y + node.height, slide.id).toBeLessThanOrEqual(1080.01);
        if (slide.pollId && node.y >= 248 && node.y < 1000 && node.kind !== "link")
          expect.soft(node.x + node.width, `${slide.id} ${node.kind}`).toBeLessThanOrEqual(1260);
      }
      for (const text of texts)
        expect
          .soft(
            text.y + text.lines.length * text.size * 1.3,
            `${slide.id}: ${text.lines.join(" ")}`,
          )
          .toBeLessThanOrEqual(text.y >= 1000 ? 1080 : 1004);
    }
  });
});
