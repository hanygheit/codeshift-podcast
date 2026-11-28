import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { EP003 } from "@/content/ep003";
import { buildDeck } from "@/lib/deck-model";

describe("shared live poll slide", () => {
  it("preserves the complete EP003 deck node output", () => {
    const nodes = JSON.stringify(buildDeck(EP003).map((slide) => slide.nodes));
    const digest = createHash("sha256").update(nodes).digest("hex");
    expect(digest).toBe("66a06cb69a4ee939605148c8b30ccfeb84dc5553af334d2f8f68ba32d5b510da");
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
