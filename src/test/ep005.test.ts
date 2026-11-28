import { describe, expect, it } from "vitest";
import { EPISODES } from "@/content/episodes";
import { buildDeck, wrapText } from "@/lib/deck-model";
import metrics from "@/lib/deck-font-metrics.json";

const ep = EPISODES.find((item) => item.id === "ep005")!;
const deck = buildDeck(ep);
const slide = (id: string) => deck.find((item) => item.id === id)!;

describe("EP005", () => {
  it("registers the episode and presents all slides in order", () => {
    expect(EPISODES.filter((item) => item.slug === "ep005")).toHaveLength(1);
    expect(ep.scheduledDate).toBe("2026-11-28");
    expect(ep.youtubeUrl).toBe("https://youtube.com/live/uZOfVM5zcSw");
    expect(deck.map((item) => item.id)).toEqual([
      "cover",
      "journey",
      "green-pr",
      "poll-spot-the-bugs",
      "trust-boundaries",
      "why-ai-raises-stakes",
      "incidents-code",
      "incidents-agents",
      "bad-best-1",
      "bad-best-2",
      "owasp-api-top10",
      "owasp-llm-top10",
      "owasp-which-list",
      "poll-spot-the-bugs-final",
      "brief-then-review",
      "agent-layers",
      "hooks-demo",
      "checklist",
      "resources-1",
      "references",
      "closing",
    ]);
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

  it("links all resources and the two poll destinations", () => {
    const links = deck.flatMap((item) =>
      item.nodes.filter((node) => node.kind === "link").map((node) => node.url),
    );
    for (const resource of ep.brief!.resourceGroups.flatMap((group) => group.items))
      expect(links).toContain(resource.url);
    for (const [id, poll] of Object.entries(ep.livePolls!)) {
      const urls = slide(id)
        .nodes.filter((node) => node.kind === "link")
        .map((node) => node.url);
      expect(urls).toContain("https://codeshift-podcast.lovable.app/poll");
      expect(urls).toContain(
        `https://codeshift-podcast.lovable.app/polls/${poll.slug}/results?host=true`,
      );
    }
    expect(
      deck
        .filter((item) =>
          item.nodes.some(
            (node) =>
              node.kind === "link" && node.url === "https://codeshift-podcast.lovable.app/poll",
          ),
        )
        .map((item) => item.id),
    ).toEqual(["poll-spot-the-bugs", "poll-spot-the-bugs-final"]);
  });

  it("shows all official API and LLM risk names", () => {
    const api = [
      "Broken Object Level Authorization",
      "Broken Authentication",
      "Broken Object Property Level Authorization",
      "Unrestricted Resource Consumption",
      "Broken Function Level Authorization",
      "Unrestricted Access to Sensitive Business Flows",
      "Server Side Request Forgery",
      "Security Misconfiguration",
      "Improper Inventory Management",
      "Unsafe Consumption of APIs",
    ];
    const llm = [
      "Prompt Injection",
      "Sensitive Information Disclosure",
      "Supply Chain",
      "Data and Model Poisoning",
      "Improper Output Handling",
      "Excessive Agency",
      "System Prompt Leakage",
      "Vector and Embedding Weaknesses",
      "Misinformation",
      "Unbounded Consumption",
    ];
    for (const [id, names] of [
      ["owasp-api-top10", api],
      ["owasp-llm-top10", llm],
    ] as const) {
      expect(slide(id).entries.map((entry) => entry.title.split(" · ")[1])).toEqual(names);
      for (const entry of slide(id).entries)
        expect(
          slide(id).nodes.some(
            (node) => node.kind === "text" && node.lines.join(" ") === entry.title,
          ),
        ).toBe(true);
    }
  });

  it("highlights the requested risks and links their official lists and incident sources", () => {
    for (const [id, highlighted, url] of [
      [
        "owasp-api-top10",
        [0, 2, 3, 4],
        "https://owasp.org/API-Security/editions/2023/en/0x11-t10/",
      ],
      ["owasp-llm-top10", [0, 1, 5], "https://genai.owasp.org/llmrisk/"],
    ] as const) {
      const item = slide(id);
      expect(item.nodes.some((node) => node.kind === "link" && node.url === url)).toBe(true);
      item.entries.forEach((entry, index) => {
        const node = item.nodes.find(
          (part) => part.kind === "text" && part.lines.join(" ") === entry.title,
        );
        expect(node?.kind === "text" && node.ink === "teal").toBe(
          highlighted.some((i) => i === index),
        );
      });
    }
    const links = deck.flatMap((item) =>
      item.nodes.filter((node) => node.kind === "link").map((node) => node.url),
    );
    for (const url of [
      "https://about.fb.com/news/2019/03/keeping-passwords-secure/",
      "https://aws.amazon.com/security/security-bulletins/AWS-2025-015/",
      "https://www.theregister.com/2025/07/22/replit_saastr_response/",
      "https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/",
    ])
      expect(links).toContain(url);
  });
});
