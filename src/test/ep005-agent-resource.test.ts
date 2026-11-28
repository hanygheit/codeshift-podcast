import { describe, expect, it } from "vitest";
import { EP005 } from "@/content/ep005";
import { buildDeck } from "@/lib/deck-model";

const url = "https://ai-agent-on-call.lovable.app/";

describe("EP005 agent permissions resource", () => {
  it("keeps the companion next to the talk and repository in the resource directory", () => {
    const items = EP005.brief!.resourceGroups[1]!.items;
    const index = items.findIndex((item) => item.title === "AI Agent On-Call");
    expect(items[index]).toMatchObject({ url, showDuplicateUrl: true });
    expect(items[index - 1]?.title).toBe("Before an AI Agent on Call");
    expect(items[index + 1]?.title).toBe("AI Agent on Call");
    const deck = buildDeck(EP005);
    expect(deck).toHaveLength(21);
    const directory = deck
      .filter((slide) => slide.part === "resources")
      .flatMap((slide) => slide.entries);
    expect(directory.filter((entry) => entry.url === url).map((entry) => entry.title)).toEqual([
      "Before an AI Agent on Call",
      "AI Agent On-Call",
    ]);
  });

  it("links the permissions card and the episode's agent-security lesson", () => {
    const slide = buildDeck(EP005).find((item) => item.id === "agent-layers")!;
    expect(slide.entries.find((item) => item.title === "Permissions")?.url).toBe(url);
    expect(slide.nodes.filter((node) => node.kind === "link" && node.url === url)).toHaveLength(2);
    expect(EP005.brief!.lessons.find((lesson) => lesson.link?.url === url)?.link?.label).toBe(
      "AI Agent On-Call",
    );
  });
});
