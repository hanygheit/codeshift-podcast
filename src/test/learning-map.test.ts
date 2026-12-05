import { describe, expect, it } from "vitest";
import { EPISODES } from "@/content/episodes";
import type { Episode } from "@/content/types";
import { buildLearningMap } from "@/lib/learning-map";

describe("learning map", () => {
  it("builds non-empty tracks from all editorial episodes", () => {
    const tracks = buildLearningMap(EPISODES);
    expect(tracks.reduce((count, track) => count + track.resources.length, 0)).toBeGreaterThan(20);
    expect(
      tracks.every((track) => track.resources.every((resource) => resource.url.startsWith("http"))),
    ).toBe(true);
  });

  it("includes only free resources and de-duplicates resource URLs", () => {
    const episode = {
      id: "ep-test",
      number: 99,
      shortTitle: "Test Episode",
      tags: ["systems"],
      topics: ["Engineering Fundamentals"],
      brief: {
        resourceGroups: [
          {
            label: "Package 01 — Foundations",
            items: [
              {
                title: "Free Course",
                provider: "Free Org · Beginner",
                url: "https://example.com/course",
                access: "Free",
              },
              {
                title: "Unrated Free Course",
                provider: "Free Org",
                url: "https://example.com/unrated",
                access: "Free",
              },
              {
                title: "Paid Course",
                provider: "Paid Org",
                url: "https://example.com/paid",
                access: "Subscription",
              },
              {
                title: "Duplicate Free Course",
                provider: "Free Org",
                url: "https://example.com/course",
                access: "Free",
              },
              {
                title: "Free Tier Course",
                provider: "Free Org",
                url: "https://example.com/free-tier",
                access: "Free tier",
              },
            ],
          },
        ],
      },
    } as Episode;
    const secondEpisode = {
      ...episode,
      id: "ep-test-2",
      number: 100,
      shortTitle: "Second Test Episode",
      tags: ["agent workflow"],
      topics: ["Coding Agents"],
    } as Episode;

    const tracks = buildLearningMap([episode, secondEpisode]);
    const all = tracks.flatMap((track) => track.resources);
    expect(all.map((resource) => resource.url)).toEqual([
      "https://example.com/course",
      "https://example.com/unrated",
    ]);
    expect(all[0]?.level).toBe("Beginner");
    expect(all[1]?.level).toBe("Not specified");
    expect(all[0]?.episodes.map((source) => source.id)).toEqual(["ep-test", "ep-test-2"]);
    expect(all[0]?.topics).toContain("Coding Agents");
    expect(all[0]?.tags).toEqual(["systems", "agent workflow"]);
    expect(all[0]?.step).toBe(1);
  });

  it("matches AI only as a word, so labels containing the letters do not land in the AI track", () => {
    const episodeWith = (label: string, url: string) =>
      ({
        id: `ep-${url}`,
        number: 1,
        shortTitle: "Test",
        tags: [],
        topics: ["Engineering Fundamentals"],
        brief: {
          resourceGroups: [
            { label, items: [{ title: label, provider: "Org", url, access: "Free" }] },
          ],
        },
      }) as unknown as Episode;
    const trackOf = (label: string) =>
      buildLearningMap([episodeWith(label, `https://example.com/${label.length}`)]).find(
        (track) => track.resources.length,
      )?.id;
    expect(trackOf("Containers & Deployment")).toBe("architecture");
    expect(trackOf("Domain Modeling Foundations")).toBe("fundamentals");
    expect(trackOf("AI-Assisted & Agentic Coding")).toBe("ai");
    expect(trackOf("Developing GenAI Applications")).toBe("ai");
  });

  it("assigns security resources to the secure engineering track", () => {
    const tracks = buildLearningMap(EPISODES);
    const security = tracks.find((track) => track.id === "security");
    expect(
      security?.resources.some(
        (resource) =>
          resource.title.toLowerCase().includes("security") ||
          resource.provider.toLowerCase().includes("owasp"),
      ),
    ).toBe(true);
  });
});
