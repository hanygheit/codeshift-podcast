import { describe, expect, it } from "vitest";
import { EPISODES } from "@/content/episodes";
import { buildDeck, wrapText } from "@/lib/deck-model";
import metrics from "@/lib/deck-font-metrics.json";
import ep006Polls from "@/content/polls/ep006";
import {
  ARCHITECTURE,
  CHALLENGE,
  DECISIONS,
  TAKEAWAYS,
  VERDICT_POLLS,
  WARMUP_POLL,
} from "@/content/ep006-design-review";

const ep = EPISODES.find((item) => item.id === "ep006")!;
const deck = buildDeck(ep);
const slide = (id: string) => deck.find((item) => item.id === id)!;
const allText = (id: string) =>
  slide(id)
    .nodes.filter((node) => node.kind === "text")
    .map((node) => node.lines.join(" "))
    .join(" ");

describe("EP006", () => {
  it("registers the episode and presents all slides in order", () => {
    expect(EPISODES.filter((item) => item.slug === "ep006")).toHaveLength(1);
    expect(EPISODES[0]?.id).toBe("ep006");
    expect(ep.scheduledDate).toBe("2026-12-05");
    expect(ep.youtubeVideoId).toBe("e8a-nKB8UcQ");
    expect(ep.youtubeUrl).toBe("https://youtube.com/live/e8a-nKB8UcQ");
    expect(deck.map((item) => item.id)).toEqual([
      "cover",
      "journey",
      "scenario",
      "numbers",
      "requirements",
      "warm-up",
      ...DECISIONS.flatMap((decision) => [
        `roads-${decision.key}`,
        `decision-${decision.key}`,
        ...decision.discuss.map((poll) => poll.id),
        `road-${decision.key}`,
      ]),
      "verdict",
      "verdict-matches",
      "verdict-challenge",
      "architecture",
      "takeaways",
      "resources-1",
      "references",
      "closing",
    ]);
    expect(deck).toHaveLength(45);
  });

  it("keeps all text readable and every primitive inside the canvas", () => {
    const glyphs = metrics as Record<string, Record<string, number>>;
    for (const item of deck) {
      const texts = item.nodes
        .filter((node) => node.kind === "text")
        .filter((node) => node.lines.length > 0);
      for (const node of item.nodes) {
        expect.soft(node.x, item.id).toBeGreaterThanOrEqual(0);
        expect.soft(node.y, item.id).toBeGreaterThanOrEqual(0);
        expect.soft(node.x + node.width, item.id).toBeLessThanOrEqual(1920.01);
        if (node.kind !== "text") {
          expect.soft(node.y + node.height, item.id).toBeLessThanOrEqual(1080.01);
        }
      }
      for (const text of texts) {
        expect
          .soft(text.y + text.lines.length * text.size * 1.3, `${item.id}: ${text.lines.join(" ")}`)
          .toBeLessThanOrEqual(text.y >= 1000 ? 1080 : 1004);
        expect.soft(text.size, `${item.id}: ${text.lines.join(" ")}`).toBeGreaterThanOrEqual(18);
        for (const line of text.lines) {
          expect
            .soft(wrapText(line, text.width, text.size, text.font), `${item.id}: ${line}`)
            .toHaveLength(1);
          for (const char of line)
            expect.soft(glyphs[text.font]?.[char], `${item.id}: ${char}`).toBeDefined();
        }
      }
      for (let i = 0; i < texts.length; i++)
        for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i]!,
            b = texts[j]!;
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
  });

  it("puts every poll on exactly one slide and every poll slide on a defined poll", () => {
    const ids = ep006Polls.map((poll) => poll.id);
    expect(ids).toEqual([
      WARMUP_POLL.id,
      ...DECISIONS.flatMap((decision) => [
        decision.key,
        ...decision.discuss.map((poll) => poll.id),
      ]),
      ...VERDICT_POLLS.map((poll) => poll.id),
    ]);
    expect(ids).toHaveLength(24);
    const onSlides = deck.flatMap((item) => (item.pollId ? [item.pollId] : []));
    expect([...onSlides].sort()).toEqual([...ids].sort());
    for (const poll of ep006Polls) {
      expect(poll.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(poll.options.length).toBeGreaterThanOrEqual(3);
      expect(poll.options.length).toBeLessThanOrEqual(6);
      for (const option of poll.options) expect(option.id).toMatch(/^[a-z0-9-]{1,32}$/);
      // Design decisions are opinions: no poll marks a "correct" road.
      expect(poll.correctOptionIds).toBeUndefined();
    }
  });

  it("keeps poll slide content clear of the live poll panel and links the vote page", () => {
    for (const item of deck.filter((entry) => entry.pollId)) {
      const url = `https://codeshift-podcast.lovable.app/vote/ep006/${item.pollId}`;
      expect(item.nodes.some((node) => node.kind === "link" && node.url === url)).toBe(true);
      const poll = ep006Polls.find((entry) => entry.id === item.pollId)!;
      expect(item.entries.map((entry) => entry.title)).toEqual(
        poll.options.map((option) => option.label),
      );
      expect(allText(item.id)).toContain(poll.question);
      // The browser overlays the poll panel on x ≥ 65.5% (1257.6 px) from y ≥ 23% (248.4 px).
      for (const node of item.nodes) {
        if (node.y < 248 || node.y >= 1000 || node.kind === "link") continue;
        const right = node.x + node.width;
        expect(right <= 1240 || node.x >= 1258, `${item.id}: ${JSON.stringify(node)}`).toBe(true);
      }
    }
  });

  it("presents all of the challenge content", () => {
    const deckText = deck.map((item) => allText(item.id)).join(" ");
    const required = [
      CHALLENGE.title,
      CHALLENGE.scenario,
      CHALLENGE.goal,
      CHALLENGE.warmup,
      ...CHALLENGE.numbers.flatMap((n) => [n.value, n.label]),
      ...CHALLENGE.functional,
      ...CHALLENGE.nonFunctional,
      ...CHALLENGE.outOfScope,
      ...DECISIONS.flatMap((decision) => [
        decision.question,
        decision.context,
        decision.recTitle,
        decision.rationale,
        decision.revisit.slice(1),
        ...decision.options.flatMap((option) => [
          option.name,
          option.summary,
          ...option.pros,
          ...option.cons,
        ]),
        ...decision.discuss.map((poll) => poll.question),
      ]),
      ...ARCHITECTURE.flatMap((lane) => lane.nodes.flatMap((node) => [node.label, node.sub])),
      ...TAKEAWAYS.flatMap((item) => [item.title, item.body]),
    ];
    for (const value of required) expect.soft(deckText, value).toContain(value);
  });

  it("highlights the recommended road and links every resource", () => {
    for (const decision of DECISIONS) {
      const item = slide(`road-${decision.key}`);
      const index = decision.options.findIndex((option) => option.id === decision.rec);
      const label = `${"ABC"[index]} — ${decision.options[index]!.name}`;
      const node = item.nodes.find(
        (part) => part.kind === "text" && part.lines.join(" ") === label,
      );
      expect(node?.kind === "text" && node.ink === "teal", decision.key).toBe(true);
    }
    const links = deck.flatMap((item) =>
      item.nodes.filter((node) => node.kind === "link").map((node) => node.url),
    );
    for (const resource of ep.brief!.resourceGroups.flatMap((group) => group.items))
      expect(links).toContain(resource.url);
    expect(links).toContain(ep.youtubeUrl);
  });
});
