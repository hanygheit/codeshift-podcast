import { describe, expect, it } from "vitest";
import { EPISODES } from "@/content/episodes";
import { buildDeck, boundedSlide, slideIndex, SLIDE_WIDTH, SLIDE_HEIGHT } from "@/lib/deck-model";
import { getResource } from "@/content/resources";

describe("shared presentation rules", () => {
  it("adds EP003 with the specified date, recording and seventeen slides", () => {
    const ep = EPISODES.find((e) => e.id === "ep003");
    if (!ep) throw new Error("EP003 missing");
    expect(ep.slug).toBe("ep003");
    expect(ep.scheduledDate).toBe("2026-10-31");
    expect(ep.youtubeUrl).toBe("https://youtube.com/live/u114p0sd86I");
    expect(buildDeck(ep)).toHaveLength(17);
    expect(buildDeck(ep).filter((s) => s.part === "resources")).toHaveLength(2);
    expect(buildDeck(ep)[0]?.subtitle).toContain("AI Wrote the Code. Would You Merge It?");
    expect(buildDeck(ep)[0]?.subtitle).toContain(
      "The agent generates the code. The engineer owns the outcome.",
    );
    expect(buildDeck(ep)[0]?.entries.map((e) => e.title)).toEqual([
      "PR ready",
      "Correct? Tested?",
      "Secure? Usable?",
      "Meets our standards?",
    ]);
  });
  it("keeps EP003 teaching content ordered, readable and non-overlapping", () => {
    const ep = EPISODES.find((e) => e.id === "ep003");
    if (!ep) throw new Error("EP003 missing");
    const deck = buildDeck(ep);
    expect(deck.map((s) => s.id)).toEqual([
      "cover",
      "journey",
      "live-poll",
      "effectiveness",
      "orchestrator",
      "assistants-agents",
      "engineering-layers",
      "task-definition",
      "task-to-pr",
      "verification",
      "quality-evidence",
      "experience-operations",
      "safe-delivery",
      "claude-workflow",
      "rules",
      "resources-1",
      "references",
    ]);
    expect(deck[8]?.entries.map((e) => e.title)).toEqual([
      "Define",
      "Plan",
      "Delegate",
      "Implement",
      "Test",
      "Review",
      "Deliver",
    ]);
    expect(deck[15]?.entries[0]?.url).toBe(
      "https://academy.claude.com/collections/build-with-claude",
    );
    expect(deck[16]?.entries.map((e) => e.url)).toEqual(
      ep.brief?.resourceGroups[1]?.items.map((e) => e.url),
    );
    expect(deck[9]?.takeaway).toContain("Delegate implementation, not accountability.");
    expect(deck[9]?.title).toBe("The Agent Says “Done.” Are We Actually Done?");
    expect(deck[9]?.subtitle).toBe("Code Complete ≠ Feature Done");
    expect(deck[9]?.entries.map((e) => e.title)).toEqual([
      "Testing",
      "Security • UI/UX",
      "Documentation • Observability",
      "Review • Safe Delivery",
    ]);
    expect(deck[10]?.entries[1]?.title).toBe("Verify OWASP risks");
    expect(deck[11]?.entries[0]?.body).toContain("screen readers");
    expect(deck[12]?.entries[0]?.body).toContain("worktrees");
    expect(deck[12]?.entries[1]?.body).toContain("approvals");
    expect(EPISODES.filter((e) => e.slug === ep.slug)).toHaveLength(1);
    for (const slide of deck) {
      const texts = slide.nodes.filter((n) => n.kind === "text").filter((n) => n.lines.length > 0);
      for (const text of texts) {
        if (text.y < 990)
          expect(
            text.y + text.lines.length * text.size * 1.3,
            `${slide.id}: ${text.lines.join(" ")}`,
          ).toBeLessThanOrEqual(966);
      }
      for (let i = 0; i < texts.length; i++)
        for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i]!,
            b = texts[j]!;
          const overlap =
            a.x < b.x + b.width &&
            b.x < a.x + a.width &&
            a.y < b.y + b.lines.length * b.size * 1.3 &&
            b.y < a.y + a.lines.length * a.size * 1.3;
          expect(overlap, `${slide.id}: ${a.lines.join(" ")} / ${b.lines.join(" ")}`).toBe(false);
        }
    }
  });
  it("uses a 16:9 1920 by 1080 canvas", () => {
    expect(SLIDE_WIDTH).toBe(1920);
    expect(SLIDE_HEIGHT).toBe(1080);
    expect(SLIDE_WIDTH / SLIDE_HEIGHT).toBe(16 / 9);
  });
  it("does not repeat the title on covers whose subtitle starts with the same title", () => {
    for (const id of ["ep008", "ep009"]) {
      const ep = EPISODES.find((episode) => episode.id === id);
      if (!ep?.presentationCover) throw new Error(`Missing cover for ${id}`);
      const texts = buildDeck(ep)[0]!
        .nodes.filter((node) => node.kind === "text")
        .map((node) => node.lines.join(" "));
      expect(texts.filter((text) => text === ep.shortTitle)).toHaveLength(1);
      expect(texts).toContain(ep.presentationCover.subtitle.split("\n").slice(1).join(" "));
    }
  });
  it("shows increasing presentation progress in the shared slide artwork", () => {
    const ep = EPISODES.find((episode) => episode.id === "ep009");
    if (!ep) throw new Error("EP009 missing");
    const deck = buildDeck(ep);
    const progress = (index: number) =>
      deck[index]?.nodes.find(
        (node) => node.kind === "rect" && node.y === 1074 && node.ink === "teal",
      );
    const first = progress(0);
    const second = progress(1);
    if (first?.kind !== "rect" || second?.kind !== "rect") throw new Error("Progress missing");
    expect(first.width).toBeGreaterThan(0);
    expect(second.width).toBeGreaterThan(first.width);
    expect(second.width).toBeLessThan(SLIDE_WIDTH);
  });
  it("never navigates before first or after last slide", () => {
    expect(boundedSlide(-1, 18)).toBe(0);
    expect(boundedSlide(18, 18)).toBe(17);
  });
  for (const ep of EPISODES) {
    it(`preserves every resource and unique slide identifier for ${ep.id}`, () => {
      const deck = buildDeck(ep);
      expect(new Set(deck.map((s) => s.id)).size).toBe(deck.length);
      const links = deck.flatMap((s) => s.nodes.filter((n) => n.kind === "link").map((n) => n.url));
      expect(links).toContain(ep.youtubeUrl);
      for (const g of ep.brief?.resourceGroups ?? [])
        for (const r of g.items) expect(links).toContain(r.url);
      for (const l of ep.brief?.caseStudy?.links ?? []) expect(links).toContain(l.url);
      for (const id of ep.resourceIds) {
        const resource = getResource(id);
        if (resource) expect(links).toContain(resource.url);
      }
    });
    it(`keeps essential content inside slide boundaries for ${ep.id}`, () => {
      for (const s of buildDeck(ep))
        for (const n of s.nodes) {
          expect(n.x).toBeGreaterThanOrEqual(0);
          expect(n.y).toBeGreaterThanOrEqual(0);
          if (n.kind === "text")
            expect(n.y + n.lines.length * n.size * 1.3).toBeLessThanOrEqual(1080);
          else expect(n.y + n.height).toBeLessThanOrEqual(1080);
        }
    });
  }
  it("uses the verified video destinations", () => {
    expect(EPISODES.find((e) => e.id === "ep001")?.youtubeUrl).toBe(
      "https://www.youtube.com/live/bJTXs9y39Lw",
    );
    expect(EPISODES.find((e) => e.id === "ep002")?.youtubeUrl).toBe(
      "https://www.youtube.com/live/CohumEwctE4",
    );
  });
  it("retains the original fundamentals and company adoption frameworks", () => {
    const first = EPISODES.find((e) => e.id === "ep001");
    const second = EPISODES.find((e) => e.id === "ep002");
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    if (!first || !second) return;
    const firstText = JSON.stringify(buildDeck(first));
    expect(firstText).toContain("Spot inefficient or incorrect logic.");
    expect(firstText).toContain("Diagnose what generated code actually does.");
    const secondText = JSON.stringify(buildDeck(second));
    expect(secondText).toContain("Pilot with a small team; set guidelines and security rules.");
    expect(secondText).toContain("Standardise workflows and invest in skills.");
  });
  it("keeps EP001 within 7–9 slides and EP002 within 14–16 slides", () => {
    const first = EPISODES.find((e) => e.id === "ep001");
    const second = EPISODES.find((e) => e.id === "ep002");
    if (!first || !second) throw new Error("Required episodes missing");
    expect(buildDeck(first).length).toBeGreaterThanOrEqual(7);
    expect(buildDeck(first).length).toBeLessThanOrEqual(9);
    expect(buildDeck(second).length).toBeGreaterThanOrEqual(14);
    expect(buildDeck(second).length).toBeLessThanOrEqual(16);
  });
  it("provides exactly one complete resource slide per EP002 package, including optional P06", () => {
    const ep = EPISODES.find((e) => e.id === "ep002");
    if (!ep) throw new Error("Required episode missing");
    const deck = buildDeck(ep);
    for (let i = 0; i < 6; i++) {
      const id = `P0${i + 1}`;
      const matches = deck.filter((s) => s.part === "resources" && s.packageId === id);
      expect(matches).toHaveLength(1);
      for (const resource of ep.brief?.resourceGroups[i]?.items ?? [])
        expect(matches[0]?.entries.map((e) => e.url)).toContain(resource.url);
    }
    expect(deck.find((s) => s.packageId === "P06")?.title).toContain("Optional");
    for (let i = 1; i <= 14; i++)
      expect(deck.flatMap((s) => s.entries).some((e) => e.title.startsWith(`R${i} / `))).toBe(true);
  });
  it("maps removed fragmented resource links to the consolidated package", () => {
    const ep = EPISODES.find((e) => e.id === "ep002");
    if (!ep) throw new Error("Required episode missing");
    const deck = buildDeck(ep);
    expect(deck[slideIndex(deck, "resources-3-4")]?.packageId).toBe("P03");
    expect(deck[slideIndex(deck, "playbook-90")]?.id).toBe("adoption");
    expect(deck[slideIndex(deck, "lessons")]?.id).toBe("lessons");
  });
});
