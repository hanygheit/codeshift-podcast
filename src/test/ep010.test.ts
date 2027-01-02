import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import pdfImages from "@/assets/deck-pdf-images.json";
import qr from "@/assets/ep010-challenge-qr.json";
import { EP010 } from "@/content/ep010";
import {
  EP010_AGENDA,
  EP010_SLIDE_IDS,
  ep010Section,
  type Ep010Segment,
} from "@/content/ep010-agenda";
import { EP010_WEEK_1, EP010_WEEK_2 } from "@/content/ep010-challenge";
import { EP010_BRIEF } from "@/content/ep010-slides";
import { EPISODES } from "@/content/episodes";
import polls from "@/content/polls/ep010";
import { buildDeck, type Primitive } from "@/lib/deck-model";

const deck = buildDeck(EP010);
const slide = (id: string) => deck.find((item) => item.id === id)!;
const urls = (id: string) =>
  slide(id).nodes.flatMap((node) => (node.kind === "link" ? [node.url] : []));
const textOf = (nodes: Primitive[]) =>
  nodes.flatMap((node) => (node.kind === "text" ? node.lines : [])).join(" ");

describe("EP010", () => {
  it("keeps the episode identity and shows the agreed deck in order", () => {
    expect(EPISODES[0]).toBe(EP010);
    expect(EP010.title).toBe("The 2027 Software Engineer | The Agentic SDLC Playbook");
    expect(EP010.scheduledDate).toBe("2027-01-02");
    expect(EP010.youtubeVideoId).toBe("S9jv0GSSDUo");
    expect(deck.map((item) => item.id)).toEqual([...EP010_SLIDE_IDS, "resources-1", "references"]);
  });

  it("gives seven segments their agreed minutes, 60 in total", () => {
    const minutes = Object.values(EP010_AGENDA).map((segment) =>
      Object.values(segment.slides).reduce((sum: number, value) => sum + value, 0),
    );
    expect(minutes).toEqual([4, 3, 17, 15, 6, 2, 13]);
    for (const key of Object.keys(EP010_AGENDA) as Ep010Segment[]) {
      const ids = EP010_BRIEF.filter((page) => page.section === ep010Section(key)).map((p) => p.id);
      expect(ids).toEqual(Object.keys(EP010_AGENDA[key].slides).filter((id) => id !== "cover"));
    }
  });

  it("opens with EP001 and links nine replays in order", () => {
    expect(textOf(slide("cover").nodes)).toContain("What should developers learn now?");
    expect(urls("cover")).toContain("https://www.youtube.com/live/bJTXs9y39Lw");
    const replays = EPISODES.filter((ep) => ep.number < 10).sort((a, b) => a.number - b.number);
    expect(urls("nine-episodes").map((url) => url.slice(-11))).toEqual(
      replays.map((ep) => ep.youtubeVideoId),
    );
  });

  it("has one 2026 slide with six linked updates", () => {
    const updates = EP010_BRIEF.filter((page) => page.section === ep010Section("updates"));
    expect(updates.map((page) => page.id)).toEqual(["topic-updates", "updates-2026"]);
    expect(urls("updates-2026").filter((url) => !url.includes("/ep010/"))).toHaveLength(6);
  });

  it("links every study day and build week to its resources", () => {
    for (const [id, steps] of [
      ["learning-week", EP010_WEEK_1],
      ["workshop-finder", EP010_WEEK_2],
    ] as const)
      expect(urls(id).sort()).toEqual(
        steps.flatMap((step) => step.links.map((link) => link.url)).sort(),
      );
  });

  it("keeps old polls archived, with none live", () => {
    expect(polls.map((poll) => poll.id)).toEqual(["guess-the-job-title", "first-25-hours"]);
    expect(polls.every((poll) => poll.archived)).toBe(true);
    expect(deck.some((item) => item.pollId)).toBe(false);
  });

  it("shows supplied pictures whole, at their own proportions, in the browser and the PDF", () => {
    const expected: Record<string, number> = {
      "/ep010/2026-timeline.webp": 512 / 640,
      "/ep010/Agentic-Software-Engineer.webp": 1600 / 1054,
    };
    const images = deck.flatMap((item) =>
      item.nodes.flatMap((node) =>
        node.kind === "image" && node.src.startsWith("/ep010/") ? [node] : [],
      ),
    );
    expect(images.map((image) => image.src)).toEqual(Object.keys(expected));
    for (const image of images) {
      expect(image.width / image.height, image.src).toBeCloseTo(expected[image.src]!, 2);
      expect(existsSync(`public${image.src}`), image.src).toBe(true);
      expect((pdfImages as Record<string, string>)[image.src]?.length).toBeGreaterThan(50_000);
    }
  });

  it("keeps host cues and the superseded agenda out of public content", () => {
    const source = [
      "ep010.ts",
      "ep010-slides.ts",
      "ep010-agenda.ts",
      "ep010-challenge.ts",
      "ep010-presentation.ts",
      "ep010-playbook.ts",
      "ep010-factory.ts",
      "ep010-draw.ts",
    ]
      .map((file) => readFileSync(`src/content/${file}`, "utf8"))
      .join("");
    expect(source).not.toMatch(/[\u0600-\u06ff]/);
    expect(source).not.toMatch(
      /New Rules|New Skills|three weeks|Week [34]|100[- ]hour|Ask CodeShift/i,
    );
    expect(existsSync("src/content/ep010-notes.ts")).toBe(false);
  });

  it("gives the challenge one duration, two weeks, everywhere viewers look", () => {
    const shown = [
      JSON.stringify(EP010),
      JSON.stringify(EP010_BRIEF),
      ...deck.flatMap((item) =>
        item.nodes.flatMap((node) => (node.kind === "text" ? [node.lines.join(" ")] : [])),
      ),
      readFileSync("src/components/ep010-challenge.tsx", "utf8"),
      readFileSync("public/ep010/CodeShift_EP010_Challenge_2027.md", "utf8"),
      readFileSync("public/ep010/CodeShift_EP010_Resources.md", "utf8"),
    ].join("\n");
    expect(shown).not.toMatch(
      /(four|\b4)[\s-]+(students?|weeks?|interns?)|internship|week [34]\b/i,
    );
    expect(shown).toMatch(/two weeks/i);
    const page = deck.find((item) => item.id.endsWith("worxforge-case"))!;
    const words = page.nodes.flatMap((node) => (node.kind === "text" ? node.lines : []));
    expect(words).toEqual(expect.arrayContaining(["Week 1", "Week 2"]));
    expect(words).not.toContain("4");
  });

  it("keeps every slide inside the canvas with readable text", () => {
    for (const item of deck)
      for (const node of item.nodes) {
        expect.soft(node.x, item.id).toBeGreaterThanOrEqual(0);
        expect.soft(node.x + node.width, item.id).toBeLessThanOrEqual(1920.01);
        if (node.kind === "text") {
          const label = `${item.id}: ${node.lines.join(" ")}`;
          expect.soft(node.size, label).toBeGreaterThanOrEqual(22);
          expect
            .soft(node.y + node.lines.length * node.size * 1.3, label)
            .toBeLessThanOrEqual(1080);
        } else expect.soft(node.y + node.height, item.id).toBeLessThanOrEqual(1080.01);
      }
  });

  it("opens each of the seven topics with a separator, and lists them on the agenda", () => {
    const topics = Object.entries(EP010_AGENDA);
    expect(deck[1]!.id).toBe("agenda");
    expect(urls("agenda")).toEqual(
      topics.map(([id]) => expect.stringContaining(`/episodes/ep010/slides?slide=topic-${id}`)),
    );
    topics.forEach(([id, topic], i) => {
      const [first] = Object.keys(topic.slides).filter((key) => !["cover", "agenda"].includes(key));
      expect(first).toBe(`topic-${id}`);
      const text = textOf(slide(first!).nodes);
      expect(text).toContain(`Topic ${i + 1} of 7`);
      for (const words of [topic.name, ...topic.discuss]) expect(text).toContain(words);
    });
  });

  it("names the topic and states a title on every other slide", () => {
    for (const topic of Object.values(EP010_AGENDA))
      for (const id of Object.keys(topic.slides)) {
        if (["cover", "agenda"].includes(id) || id.startsWith("topic-")) continue;
        const text = textOf(slide(id).nodes);
        expect(text, id).toContain(topic.name);
        expect(text, id).toContain(slide(id).title);
      }
  });

  it("introduces the Software Factory in three slides, with its source", () => {
    expect(Object.keys(EP010_AGENDA.factory.slides)).toHaveLength(3);
    expect(urls("factory-idea")).toContain("https://factory.strongdm.ai/");
  });

  it("finishes every build complete", () => {
    for (const item of deck)
      for (const node of item.nodes)
        if (node.until !== undefined) {
          expect(node.until, item.id).toBeGreaterThan(node.step ?? 0);
          expect(
            item.nodes.some((other) => other.step === node.until),
            item.id,
          ).toBe(true);
        }
  });

  it("opens the challenge from the code on the last slide", () => {
    expect(qr.url).toBe("https://codeshift-podcast.lovable.app/episodes/ep010#challenge");
    expect(urls("share-project")).toContain(qr.url);
    expect(qr.rows.every((row) => row.length === qr.rows.length)).toBe(true);
  });
});
