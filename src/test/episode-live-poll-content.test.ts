import { describe, expect, it } from "vitest";
import ep003Polls from "@/content/polls/ep003";
import ep005Polls from "@/content/polls/ep005";
import ep006Polls from "@/content/polls/ep006";
import ep007Polls from "@/content/polls/ep007";
import ep008Polls from "@/content/polls/ep008";
import ep009Polls from "@/content/polls/ep009";
import ep010Polls from "@/content/polls/ep010";

describe("episode poll definitions", () => {
  for (const [episode, polls] of [
    ["ep003", ep003Polls],
    ["ep005", ep005Polls],
    ["ep006", ep006Polls],
    ["ep007", ep007Polls],
    ["ep008", ep008Polls],
    ["ep009", ep009Polls],
    ["ep010", ep010Polls],
  ] as const) {
    it(`${episode} uses valid, unique IDs and earlier comparisons`, () => {
      const seen = new Set<string>();
      for (const poll of polls) {
        expect(poll.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        expect(seen.has(poll.id)).toBe(false);
        if (poll.compareWith) expect(seen.has(poll.compareWith)).toBe(true);
        const options = new Set(poll.options.map((option) => option.id));
        expect(options.size).toBe(poll.options.length);
        for (const id of poll.correctOptionIds ?? []) expect(options.has(id)).toBe(true);
        for (const id of Object.keys(poll.explanations)) expect(options.has(id)).toBe(true);
        for (const [id, lines] of Object.entries(poll.highlightLines ?? {})) {
          expect(options.has(id)).toBe(true);
          for (const line of lines) expect(line).toBeGreaterThan(0);
          for (const line of lines) expect(line).toBeLessThanOrEqual(poll.code?.length ?? 0);
        }
        seen.add(poll.id);
      }
    });
  }
});
