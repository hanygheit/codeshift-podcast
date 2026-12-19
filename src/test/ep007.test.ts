import { describe, expect, it } from "vitest";
import { EPISODES } from "@/content/episodes";
import ep007Polls from "@/content/polls/ep007";
import { EP007_BRIEF } from "@/content/ep007-slides";
import { NEXT_PR_CHECKLIST, REVIEW_RISKS, REVIEW_STEPS } from "@/content/ep007-review-playbook";
import { buildDeck, wrapText } from "@/lib/deck-model";
import { buildLearningMap } from "@/lib/learning-map";
import type { Primitive } from "@/lib/deck-model";

const episode = EPISODES.find((item) => item.id === "ep007")!;
const deck = buildDeck(episode);
const slide = (id: string) => deck.find((item) => item.id === id)!;
type TextPrimitive = Extract<Primitive, { kind: "text" }>;
const text = (id: string) =>
  slide(id)
    .nodes.filter((node) => node.kind === "text")
    .map((node) => node.lines.join(" "))
    .join(" ");

describe("EP007", () => {
  it("registers the editorial episode and complete 34-slide deck", () => {
    expect(EPISODES.filter((item) => item.slug === "ep007")).toHaveLength(1);
    expect(EPISODES[1]?.id).toBe("ep007");
    expect(episode.scheduledDate).toBe("2026-12-12");
    expect(episode.durationMinutes).toBe(60);
    expect(episode.youtubeVideoId).toBe("VsPRogprlT8");
    expect(episode.youtubeUrl).toBe("https://youtube.com/live/VsPRogprlT8");
    expect(episode.thumbnail).toBe("https://i.ytimg.com/vi/VsPRogprlT8/maxresdefault.jpg");
    expect(deck).toHaveLength(34);
    expect(deck.map((item) => item.id)).toEqual([
      "cover",
      ...EP007_BRIEF.filter((page) => !page.last).map((page) => page.id),
      "resources-1",
      "references",
      ...EP007_BRIEF.filter((page) => page.last).map((page) => page.id),
    ]);
  });

  it("keeps slide text readable, non-overlapping and within the 16:9 canvas", () => {
    for (const item of deck) {
      const texts = item.nodes.filter(
        (node): node is TextPrimitive => node.kind === "text" && node.lines.length > 0,
      );
      for (const node of item.nodes) {
        expect.soft(node.x, item.id).toBeGreaterThanOrEqual(0);
        expect.soft(node.y, item.id).toBeGreaterThanOrEqual(0);
        expect.soft(node.x + node.width, item.id).toBeLessThanOrEqual(1920.01);
        if (node.kind !== "text")
          expect.soft(node.y + node.height, item.id).toBeLessThanOrEqual(1080.01);
      }
      for (const node of texts) {
        expect
          .soft(node.y + node.lines.length * node.size * 1.3, `${item.id}: ${node.lines.join(" ")}`)
          .toBeLessThanOrEqual(node.y >= 1000 ? 1080 : 1004);
        expect.soft(node.size, `${item.id}: ${node.lines.join(" ")}`).toBeGreaterThanOrEqual(18);
        for (const line of node.lines)
          expect
            .soft(wrapText(line, node.width, node.size, node.font), `${item.id}: ${line}`)
            .toHaveLength(1);
      }
      for (let i = 0; i < texts.length; i++) {
        for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i]!;
          const b = texts[j]!;
          const overlap =
            a.x + 0.5 < b.x + b.width &&
            b.x + 0.5 < a.x + a.width &&
            a.y + 0.5 < b.y + b.lines.length * b.size * 1.3 &&
            b.y + 0.5 < a.y + a.lines.length * a.size * 1.3;
          expect
            .soft(overlap, `${item.id}: ${a.lines.join(" ")} / ${b.lines.join(" ")}`)
            .toBe(false);
        }
      }
    }
  });

  it("attaches every live poll once and compares identical opening and closing choices", () => {
    const pollIds = ep007Polls.map((poll) => poll.id);
    expect(pollIds).toEqual(["review-before", "approve-pr", "review-after"]);
    expect(deck.flatMap((item) => (item.pollId ? [item.pollId] : [])).sort()).toEqual(
      [...pollIds].sort(),
    );
    expect(ep007Polls[0]?.correctOptionIds).toBeUndefined();
    expect(ep007Polls[1]?.correctOptionIds).toBeUndefined();
    expect(ep007Polls[2]?.compareWith).toBe("review-before");
    expect(ep007Polls[0]?.question).toBe(ep007Polls[2]?.question);
    expect(ep007Polls[0]?.options).toEqual(ep007Polls[2]?.options);
    for (const poll of ep007Polls) {
      expect(poll.options.map((option) => option.id)).toEqual(["a", "b", "c", "d"]);
      expect(poll.explanations).toEqual({});
    }

    for (const pollSlide of deck.filter((item) => item.pollId)) {
      const url = `https://codeshift-podcast.lovable.app/vote/ep007/${pollSlide.pollId}`;
      expect(pollSlide.nodes.some((node) => node.kind === "link" && node.url === url)).toBe(true);
      for (const node of pollSlide.nodes) {
        if (node.y < 248 || node.y >= 1000 || node.kind === "link") continue;
        const right = node.x + node.width;
        expect(right <= 1240 || node.x >= 1258, pollSlide.id).toBe(true);
      }
    }
  });

  it("keeps the challenge answer hidden until after the audience vote", () => {
    const revealIndex = deck.findIndex((item) => item.id === "challenge-reveal");
    const beforeReveal = deck
      .slice(0, revealIndex)
      .map((item) =>
        item.nodes
          .filter((node) => node.kind === "text")
          .flatMap((node) => node.lines)
          .join(" "),
      )
      .join(" ")
      .toLowerCase();
    expect(revealIndex).toBeGreaterThan(deck.findIndex((item) => item.id === "approve-pr"));
    expect(beforeReveal).not.toContain("egp 475");
    expect(beforeReveal).not.toContain("after discounts");
    expect(beforeReveal).not.toContain("charge shipping");
    expect(text("challenge-reveal")).toContain("EGP 475");
    expect(text("challenge-reveal")).toContain("EGP 499");
    expect(text("challenge-reveal")).toContain("EGP 500");
    expect(text("challenge-reveal")).toContain("EGP 501");
  });

  it("keeps the practical playbook and responsibility checklist complete", () => {
    expect(REVIEW_STEPS).toHaveLength(10);
    expect(REVIEW_RISKS.map((risk) => risk.level)).toEqual(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);
    expect(NEXT_PR_CHECKLIST).toHaveLength(10);
    expect(text("playbook-workflow")).toContain("01 · DETAILED USER STORIES");
    expect(text("playbook-workflow")).toContain("05 · CODE DEFENSE · HUMAN");
    expect(text("playbook-workflow")).toContain("DEFEND THE DECISION.");
    expect(text("playbook-steps-1-5")).toContain("01 · Intent & specification");
    expect(text("playbook-steps-1-5")).toContain("05 · Structural quality");
    expect(text("playbook-steps-6-10")).toContain("06 · Independent AI review");
    expect(text("playbook-steps-6-10")).toContain("10 · Approval, release & monitoring");
    expect(text("next-pull-request")).toContain("Are requirements and exclusions unambiguous?");
    expect(text("review-responsibilities")).toContain("Product / domain expert");
  });

  it("shows the supplied original-post wording and links back to the source", () => {
    expect(text("uncle-bob")).toContain("test coverage");
    expect(text("uncle-bob")).toContain("The code itself I leave to the AI.");
    expect(text("uncle-bob")).toContain("manage from a higher level.");
    expect(text("uncle-bob")).toContain("metrics guarantee correctness");
    expect(
      slide("uncle-bob").nodes.some(
        (node) =>
          node.kind === "link" &&
          node.url === "https://x.com/unclebobmartin/status/2044114698451476492",
      ),
    ).toBe(true);
  });

  it("links every curated reference and toolkit download in the deck", () => {
    const links = deck.flatMap((item) =>
      item.nodes.filter((node) => node.kind === "link").map((node) => node.url),
    );
    for (const resource of episode.brief!.resourceGroups.flatMap((group) => group.items))
      expect(links, resource.url).toContain(resource.url);
    for (const poll of ep007Polls)
      expect(links).toContain(`https://codeshift-podcast.lovable.app/vote/ep007/${poll.id}`);
    expect(links).toContain(episode.youtubeUrl);
    expect(links).toContain("https://github.com/TNG/ArchUnitNET");
    expect(links).toContain("https://github.com/BenMorris/NetArchTest");
    expect(links).toContain(
      "https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/overview",
    );
  });

  it("places architecture resources in the architecture learning track", () => {
    const tracks = buildLearningMap([episode]);
    const architecture = tracks.find((track) => track.id === "architecture")!;
    const ai = tracks.find((track) => track.id === "ai")!;
    expect(architecture.resources.map((resource) => resource.title)).toContain(
      "ArchUnit User Guide",
    );
    expect(ai.resources.map((resource) => resource.title)).not.toContain("ArchUnit User Guide");
  });
});
