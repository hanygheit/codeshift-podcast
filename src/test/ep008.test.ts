import { describe, expect, it } from "vitest";
import { EP008 } from "@/content/ep008";
import { EPISODES } from "@/content/episodes";
import { EP008_BRIEF } from "@/content/ep008-slides";
import polls from "@/content/polls/ep008";
import { buildDeck, type Primitive } from "@/lib/deck-model";

describe("EP008", () => {
  const deck = buildDeck(EP008);

  it("registers the episode and its complete deck", () => {
    expect(EPISODES[1]).toBe(EP008);
    expect(EP008.youtubeVideoId).toBe("hIy10Cne7rg");
    expect(EP008.scheduledDate).toBe("2026-12-19");
    expect(EP008.durationMinutes).toBe(60);
    expect(deck.map((slide) => slide.id)).toEqual([
      "cover",
      ...EP008_BRIEF.filter((page) => !page.last).map((page) => page.id),
      "resources-1",
      "references",
      ...EP008_BRIEF.filter((page) => page.last).map((page) => page.id),
    ]);
  });

  it("keeps each poll readable alongside the live panel and linked in the PDF", () => {
    for (const poll of polls) {
      const slide = deck.find((item) => item.pollId === poll.id);
      expect(slide).toBeDefined();
      expect(slide!.entries.map((entry) => entry.title)).toEqual(
        poll.options.map((option) => option.label),
      );
      expect(
        slide!.nodes.some(
          (node) =>
            node.kind === "link" &&
            node.url === `https://codeshift-podcast.lovable.app/vote/ep008/${poll.id}`,
        ),
      ).toBe(true);
      for (const node of slide!.nodes) {
        if (node.y < 248 || node.y >= 1000 || node.kind === "link") continue;
        expect(node.x + node.width <= 1240 || node.x >= 1258, poll.id).toBe(true);
      }
    }
  });

  it("keeps the workshop example explicitly illustrative", () => {
    const pages = EP008_BRIEF.filter((page) => page.id.startsWith("workshop-"));
    expect(pages).toHaveLength(3);
    expect(pages.every((page) => page.section.includes("ILLUSTRATIVE"))).toBe(true);
  });

  it("keeps slide text and shapes within the canvas without overlapping text", () => {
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
      }
      for (const [i, a] of texts.entries()) {
        expect
          .soft(a.y + a.lines.length * a.size * 1.3, `${slide.id}: ${a.lines.join(" ")}`)
          .toBeLessThanOrEqual(a.y >= 1000 ? 1080 : 1004);
        for (const b of texts.slice(i + 1)) {
          const overlaps =
            a.x + 0.5 < b.x + b.width &&
            b.x + 0.5 < a.x + a.width &&
            a.y + 0.5 < b.y + b.lines.length * b.size * 1.3 &&
            b.y + 0.5 < a.y + a.lines.length * a.size * 1.3;
          expect
            .soft(overlaps, `${slide.id}: ${a.lines.join(" ")} / ${b.lines.join(" ")}`)
            .toBe(false);
        }
      }
    }
  });
});
