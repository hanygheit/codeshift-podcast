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

describe("EP005 Spot the Bugs migration", () => {
  const sql = readFileSync("supabase/migrations/20261128164000_ep005_spot_the_bugs.sql", "utf8");

  it("seeds two hidden draft rounds with all six exact choices and no descriptive answer hints", () => {
    expect(sql).toContain("('ep005-spot-the-bugs', 'Round 1: Spot the Bugs')");
    expect(sql).toContain("('ep005-spot-the-bugs-final', 'Round 2: Spot the Bugs — Now You Know')");
    expect(sql).toContain("Select ALL the real security issues ☑️ (pick as many as you want)");
    expect(sql).toMatch(/::jsonb,\s*'draft', false, true, array\['b','c','d','e'\]/);
    const raw = sql.match(/'(\[\s*\{"id":"a"[\s\S]*?\])'::jsonb/)?.[1];
    expect(raw).toBeDefined();
    const choices = JSON.parse(raw!.replaceAll("''", "'")) as Option[];
    expect(choices).toEqual([
      { id: "a", label: "SQL injection in the order lookup (line 8)", description: "" },
      { id: "b", label: "SQL injection through the sort parameter (line 10)", description: "" },
      { id: "c", label: "Any logged-in user can read anyone's order (lines 2–8)", description: "" },
      { id: "d", label: "Customer notes can hijack the AI summary (lines 12–14)", description: "" },
      { id: "e", label: "Auth tokens end up in the logs (line 4)", description: "" },
      {
        id: "f",
        label: "Keeping the DB connection string in an env variable is insecure (line 6)",
        description: "",
      },
    ]);
    for (const choice of choices) {
      expect(choice.id).toMatch(/^[a-z0-9-]{1,32}$/);
      expect(choice.label.length).toBeLessThanOrEqual(100);
    }
    expect(sql).toMatch(/on conflict \(slug\) do nothing/i);
    expect(sql).toMatch(/set status = 'closed'[\s\S]*'ep005-green-pr', 'ep005-green-pr-revote'/);
    expect(sql).not.toMatch(/delete from|truncate|set status = 'live'/i);
  });

  it("validates option sets and makes multiple rows immutable at the database boundary", () => {
    expect(sql).toContain("allow_multiple boolean not null default false");
    expect(sql).toContain("correct_option_ids text[] not null default '{}'");
    expect(sql).toContain("alter column option_id drop not null");
    expect(sql).toContain("add column option_ids text[]");
    expect(sql).toContain("cardinality(ids) > 0");
    expect(sql).toContain("count(distinct id)");
    expect(sql).toContain("id is null or not exists");
    expect(sql).toContain("polls_correct_choices_valid");
    expect(sql).toContain("poll_votes_selection_shape");
    expect(sql).toContain("if old.option_ids is not null");
    expect(sql).toContain("message = 'poll_submission_immutable'");
    expect(sql).toContain("before insert or update on public.poll_votes");
    expect(sql).toContain("for share");
    expect(sql).toMatch(
      /if poll\.allow_multiple then\s+if poll\.status not in \('live', 'open'\) then\s+raise exception using errcode = '23514', message = 'poll_multiple_closed'/,
    );
    expect(sql).toContain("v.option_ids @> p.correct_option_ids");
    expect(sql).toContain("v.option_ids <@ p.correct_option_ids");
    expect(sql).toMatch(
      /public\.poll_multiple_results\(uuid\)[\s\S]*from public, anon, authenticated/,
    );
    expect(sql).toMatch(/public\.poll_multiple_results\(uuid\) to service_role/);
  });
});
