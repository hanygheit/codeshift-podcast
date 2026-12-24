import { describe, expect, it } from "vitest";
import { EP009 } from "@/content/ep009";
import { EPISODES } from "@/content/episodes";
import { EP009_BRIEF } from "@/content/ep009-slides";
import polls from "@/content/polls/ep009";
import { buildDeck, type Primitive } from "@/lib/deck-model";
import { buildLearningMap } from "@/lib/learning-map";

describe("EP009", () => {
  const deck = buildDeck(EP009);

  it("registers the scheduled episode and 34-slide presentation", () => {
    expect(EPISODES[0]).toBe(EP009);
    expect(EP009.title).toBe("The Code Is Done. Are We Ready to Go Live?");
    expect(EP009.scheduledDate).toBe("2026-12-26");
    expect(EP009.durationMinutes).toBe(60);
    expect(EP009.youtubeUrl).toBe("https://youtube.com/live/IRY9T3MclaE");
    expect(EP009.reminderUrl).toBe(EP009.youtubeUrl);
    expect(deck).toHaveLength(34);
    expect(deck.map((slide) => slide.id)).toEqual([
      "cover",
      ...EP009_BRIEF.filter((page) => !page.last).map((page) => page.id),
      "resources-1",
      "references",
      ...EP009_BRIEF.filter((page) => page.last).map((page) => page.id),
    ]);
  });

  it("adds the curated links to the expected learning-map tracks", () => {
    expect(EP009.brief?.resourceGroups.map((group) => group.items.length)).toEqual([5, 5]);
    const tracks = buildLearningMap(EPISODES).map((track) => ({
      id: track.id,
      urls: track.resources.map((resource) => resource.url),
    }));
    expect(tracks.find((track) => track.id === "fundamentals")?.urls).toContain(
      "https://www.istqb.com/certifications/ctfl/syllabus/",
    );
    expect(tracks.find((track) => track.id === "ai")?.urls).toContain(
      "https://github.com/promptfoo/promptfoo",
    );
  });

  it("keeps both live polls in the deck, readable beside the overlay, and linked in the PDF", () => {
    expect(polls.map((poll) => poll.id)).toEqual(["testing-handoff", "production-go-live"]);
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
            node.url === `https://codeshift-podcast.lovable.app/vote/ep009/${poll.id}`,
        ),
      ).toBe(true);
      for (const node of slide!.nodes) {
        if (node.y < 248 || node.y >= 1000 || node.kind === "link") continue;
        expect(node.x + node.width <= 1200, poll.id).toBe(true);
      }
    }
  });

  it("keeps all slide content inside the shared 16:9 canvas", () => {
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
