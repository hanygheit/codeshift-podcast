import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type Option = { id: string; label: string; description: string };

describe("EP005 live poll seed", () => {
  it("creates the two opinion polls as valid drafts with identical options", () => {
    const sql = readFileSync("supabase/migrations/20261128120000_ep005_live_polls.sql", "utf8");
    const rows = [
      ...sql.matchAll(
        /\(\s*'([^']+)',\s*(\d+),\s*'([^']+)',\s*'([^']+)',\s*'((?:[^']|'')*)'::jsonb,\s*'([^']+)',\s*(true|false)\s*\)/g,
      ),
    ];
    expect(rows).toHaveLength(2);
    expect(rows.map((row) => row[1])).toEqual(["ep005-green-pr", "ep005-green-pr-revote"]);
    expect(rows.map((row) => [row[3], row[4]])).toEqual([
      [
        "The Code Works. Would You Approve It?",
        "An AI agent wrote the endpoint and every test passes. What do you do with the pull request?",
      ],
      [
        "One Hour Later: Would You Approve It Now?",
        "Same pull request, one hour later. The AI wrote it and every test passes. What do you do now?",
      ],
    ]);
    const options = rows.map((row) => {
      const [, slug, episode, title, question, rawOptions, status, revealed] = row;
      expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(episode).toBe("5");
      expect(title?.length).toBeLessThanOrEqual(160);
      expect(question?.length).toBeLessThanOrEqual(500);
      expect(status).toBe("draft");
      expect(revealed).toBe("false");
      const parsed = JSON.parse(rawOptions!.replaceAll("''", "'")) as Option[];
      expect(parsed.length).toBeGreaterThanOrEqual(2);
      expect(parsed.length).toBeLessThanOrEqual(6);
      expect(new Set(parsed.map((option) => option.id)).size).toBe(parsed.length);
      for (const option of parsed) {
        expect(option.id).toMatch(/^[a-z0-9-]{1,32}$/);
        expect(option.label.length).toBeLessThanOrEqual(100);
        expect(option.description.length).toBeLessThanOrEqual(260);
      }
      return parsed;
    });
    expect(options[0]).toEqual([
      {
        id: "a",
        label: "A — Approve",
        description: "The tests are green and the agent says it's ready.",
      },
      {
        id: "b",
        label: "B — Request changes",
        description: "Something is missing, even if the tests pass.",
      },
      {
        id: "c",
        label: "C — Ask one question first",
        description: "I need one answer before I decide.",
      },
    ]);
    expect(options[1]).toEqual(options[0]);
    expect(sql).toMatch(/on conflict \(slug\) do nothing/i);
  });
});
