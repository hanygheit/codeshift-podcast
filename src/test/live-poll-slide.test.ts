import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { EP003 } from "@/content/ep003";
import { buildDeck } from "@/lib/deck-model";

describe("shared live poll slide", () => {
  it("preserves the complete EP003 deck node output", () => {
    const nodes = JSON.stringify(
      buildDeck(EP003).map((slide) => slide.nodes),
      (key, value) =>
        key === "ink" && value === "qr-background"
          ? "foreground"
          : key === "ink" && value === "qr-foreground"
            ? "background"
            : value,
    );
    const digest = createHash("sha256").update(nodes).digest("hex");
    expect(digest).toBe("fa160360293e77cd9f1803329e011bb154961c60b086dbb45c590d42727c7b17");
  });

  it("renders a registered poll with its own destination and a results placeholder", () => {
    const ep = {
      ...EP003,
      livePolls: { "live-poll": { slug: "ep005-green-pr" } },
    };
    const slide = buildDeck(ep).find((item) => item.id === "live-poll");
    expect(slide).toBeDefined();
    const nodes = slide!.nodes;
    expect(
      nodes.some(
        (node) => node.kind === "link" && node.url === "https://codeshift-podcast.lovable.app/poll",
      ),
    ).toBe(true);
    expect(
      nodes.some(
        (node) =>
          node.kind === "link" &&
          node.url ===
            "https://codeshift-podcast.lovable.app/polls/ep005-green-pr/results?host=true",
      ),
    ).toBe(true);
    expect(nodes.some((node) => node.kind === "text" && node.lines.includes("Live results"))).toBe(
      true,
    );
    expect(
      nodes.some(
        (node) =>
          node.kind === "text" &&
          node.ink === "teal" &&
          node.lines.includes("D — Auto-merge within approved limits"),
      ),
    ).toBe(false);
  });
});
