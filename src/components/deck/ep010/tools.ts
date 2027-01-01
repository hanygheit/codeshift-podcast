import { useState } from "react";
import type { ZodType } from "zod";
import { EPISODES } from "@/content/episodes";
import { buildDeck } from "@/lib/deck-model";
import {
  categories,
  categoryKeys,
  competencies,
  milestones,
  planNote,
  profileNote,
  rankGaps,
  CAREER_PROFILES,
  type Category,
  type CareerProfile,
  type Depths,
  type Level,
  type Plan,
} from "@/content/ep010-careers";
import { scenarios } from "@/content/ep010-exercises";

export function useSaved<T>(id: string, schema: ZodType<T>, initial: T) {
  const key = `codeshift:ep010:${id}:1`;
  const [loaded] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return { value: raw === null ? initial : schema.parse(JSON.parse(raw)), error: "" };
    } catch {
      return { value: initial, error: "Saved data unavailable. Using defaults on this page." };
    }
  });
  const [value, setValue] = useState(loaded.value);
  const [error, setError] = useState(loaded.error);
  function save(next: T, reset = false) {
    setValue(next);
    try {
      if (reset) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, JSON.stringify(next));
      setError("");
    } catch {
      setError("Storage unavailable. Changes will only last on this page.");
    }
  }
  return { value, save, error, reset: () => save(initial, true) };
}

export const activities: Record<Category, [string, string, string]> = {
  foundations: ["Trace a slow query and justify the index.", "CS50x", "ep001/resources-1"],
  development: [
    "Deliver a tested vertical slice with a failure case.",
    "Coverage Best Practices",
    "ep009/resources-1",
  ],
  agentic: [
    "Write a spec, bound an agent task and review the diff.",
    "GitHub Spec Kit",
    "ep008/resources-1",
  ],
  architecture: [
    "Compare two designs and record the rejected trade-off.",
    "System Design Primer",
    "ep002/resources-5",
  ],
  genai: [
    "Build a retrieval example and score unsupported questions.",
    "Promptfoo",
    "ep009/references",
  ],
  domain: [
    "Map exceptions with a domain expert; agree on examples.",
    "Business analysis",
    "ep008/inside-business-analysis",
  ],
  project: [
    "Ship a reproducible demo with a rollback checklist.",
    "Release evidence",
    "ep009/quality-before-code",
  ],
};

export const slidePath = (episode: string, slide: string) =>
  `/episodes/${episode}/slides?slide=${slide}`;
export function resourcePath(key: Category) {
  const [episode, slide] = activities[key][2].split("/");
  return slidePath(episode!, slide!);
}

export function profileText(level: Level, role: CareerProfile, current: Depths) {
  const target = CAREER_PROFILES[role];
  const gaps = rankGaps(current, target);
  return [
    `${level} → ${role} · current / target`,
    profileNote,
    ...competencies.map(([key, label]) => `${label}: ${current[key]} / ${target[key]}`),
    ...gaps.map((g) => `${g.name} (+${g.gap}): ${activities[g.category][0]}`),
  ].join("\n");
}

export function planMarkdown(
  level: Level,
  role: CareerProfile,
  focus: Category,
  weekly: number,
  plan: Plan,
  deliverable: string,
) {
  const schedule = milestones(plan, weekly);
  return [
    `# ${level} → ${role} · 100 hours`,
    planNote,
    `Focus: ${categories[focus]} · ${weekly} h/week · ${schedule.length} weeks`,
    "",
    ...categoryKeys.map(
      (k) =>
        `- ${categories[k]}: ${plan[k]} h${plan[k] ? ` · ${activities[k][0]} [${activities[k][1]}](https://codeshift-podcast.lovable.app${resourcePath(k)})` : ""}`,
    ),
    "",
    `Deliverable: ${deliverable}`,
    "",
    "## Weekly milestones",
    ...schedule.map(
      (week, i) =>
        `- Week ${i + 1}: ${week.map(({ key, hours }) => `${categories[key]} ${hours} h`).join(", ")}`,
    ),
  ].join("\n");
}

function indexArchive() {
  // Exclude this demonstration itself, which contains the deliberately unsupported question.
  return EPISODES.filter((ep) => ep.number < 10).flatMap((ep) =>
    buildDeck(ep).map((slide) => ({
      episode: ep.id,
      slide: slide.id,
      title: slide.title,
      url: slidePath(ep.id, slide.id),
      passages: [
        ...(slide.layout === "cover" ? [ep.title, ep.summary, ep.description] : []),
        slide.title,
        slide.subtitle,
        slide.takeaway,
        ...slide.entries.map((e) => `${e.title} ${e.body}`.trim()),
      ].filter((line): line is string => !!line),
    })),
  );
}
let archive: ReturnType<typeof indexArchive> | undefined;
const normalize = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[?!.]+$/, "")
    .trim();
export function searchEpisodes(query: string) {
  const prepared = scenarios.find((item) => normalize(item.question) === normalize(query));
  const ignored = new Set(
    "what did you say about for the would when should start with from this that how are and can does an".split(
      " ",
    ),
  );
  const words = [...new Set(normalize(query).match(/[\p{L}\p{N}]+/gu))].filter(
    (w) => w.length > 1 && !ignored.has(w),
  );
  if (!words.length) return { prepared, results: [] };
  archive ??= indexArchive();
  const results = archive
    .flatMap((item) => {
      const best = item.passages
        .map((passage) => {
          const line = passage.toLowerCase();
          return { passage, score: words.filter((w) => line.includes(w)).length };
        })
        .sort((a, b) => b.score - a.score)[0];
      return best?.score ? [{ ...item, ...best }] : [];
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
  return { prepared, results };
}
