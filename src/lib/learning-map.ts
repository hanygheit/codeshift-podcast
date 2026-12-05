import type { Episode, Topic } from "@/content/types";

export type LearningTrackId = "fundamentals" | "architecture" | "ai" | "security" | "career";

export interface LearningMapResource {
  title: string;
  provider: string;
  url: string;
  episodes: { id: string; number: number; title: string }[];
  topics: Topic[];
  tags: string[];
  level: LearningDifficulty;
  group: string;
  step: number;
}

export type LearningDifficulty =
  "Beginner" | "Intermediate" | "Advanced" | "All levels" | "Not specified";

export interface LearningMapTrack {
  id: LearningTrackId;
  title: string;
  description: string;
  resources: LearningMapResource[];
}

export const LEARNING_TRACKS: Omit<LearningMapTrack, "resources">[] = [
  {
    id: "fundamentals",
    title: "Engineering Foundations",
    description: "Programming, computer science, databases, Git, testing and full-stack delivery.",
  },
  {
    id: "architecture",
    title: "Architecture & Systems",
    description: "System design, data, components, deployment, reliability and trade-offs.",
  },
  {
    id: "ai",
    title: "AI-Native Engineering",
    description: "AI-assisted coding, coding agents, context, evaluation and agentic workflows.",
  },
  {
    id: "security",
    title: "Secure Engineering",
    description: "Secure coding, authorization, secrets, APIs and AI application security.",
  },
  {
    id: "career",
    title: "Career & Leadership",
    description: "Team adoption, engineering judgment, learning strategy and technical leadership.",
  },
];

function classifyTrack(episode: Episode, groupLabel: string): LearningTrackId {
  const label = groupLabel.toLowerCase();

  if (/security|owasp|secrets|authorization|incidents/.test(label)) return "security";
  // "ai" as a word (or in "genai"), so labels such as "Containers" or "Domain" do not match.
  if (/package 04|\bai\b|genai|agent|llm|generative/.test(label)) return "ai";
  if (/package 05|architecture|system|production|deployment|style|messaging/.test(label)) {
    return "architecture";
  }
  if (/career|leadership|adoption|management/.test(label)) return "career";
  if (
    /package 01|package 02|package 03|foundation|programming|computer science|full-stack|practical software|engineering/.test(
      label,
    )
  ) {
    return "fundamentals";
  }

  if (episode.tags.some((tag) => /security|owasp|authorization|secret/i.test(tag))) {
    return "security";
  }
  if (episode.topics.includes("Architecture & System Design")) return "architecture";
  if (
    episode.topics.includes("Coding Agents") ||
    episode.topics.includes("AI-Native Engineering")
  ) {
    return "ai";
  }
  if (
    episode.topics.includes("Career Growth") ||
    episode.topics.includes("Leadership & AI Adoption")
  ) {
    return "career";
  }
  return "fundamentals";
}

function classifyDifficulty(
  level: LearningMapResource["level"] | undefined,
  provider: string,
  groupLabel: string,
): LearningDifficulty {
  if (level) return level;
  const text = `${provider} ${groupLabel}`;
  const match = /\b(beginner|intermediate|advanced)\b/i.exec(text);
  const difficulty = match?.[1]?.toLowerCase();
  if (difficulty === "beginner") return "Beginner";
  if (difficulty === "intermediate") return "Intermediate";
  if (difficulty === "advanced") return "Advanced";
  return "Not specified";
}

export function buildLearningMap(episodes: Episode[] = []): LearningMapTrack[] {
  const tracks = LEARNING_TRACKS.map((track) => ({
    ...track,
    resources: [] as LearningMapResource[],
  }));
  const resourcesByUrl = new Map<string, LearningMapResource>();

  for (const episode of [...episodes].sort((a, b) => a.number - b.number)) {
    for (const group of episode.brief?.resourceGroups ?? []) {
      for (const resource of group.items) {
        if (resource.access !== "Free") continue;

        const key = resource.url.trim();
        const existing = resourcesByUrl.get(key);
        if (existing) {
          if (!existing.episodes.some((source) => source.id === episode.id)) {
            existing.episodes.push({
              id: episode.id,
              number: episode.number,
              title: episode.shortTitle,
            });
          }
          existing.topics = [...new Set([...existing.topics, ...episode.topics])];
          existing.tags = [...new Set([...existing.tags, ...episode.tags])];
          continue;
        }

        const trackId = classifyTrack(episode, group.label);
        const track = tracks.find((item) => item.id === trackId);
        const item: LearningMapResource = {
          title: resource.title,
          provider: resource.provider,
          url: resource.url,
          episodes: [{ id: episode.id, number: episode.number, title: episode.shortTitle }],
          topics: [...episode.topics],
          tags: [...episode.tags],
          level: classifyDifficulty(resource.level, resource.provider, group.label),
          group: group.label,
          step: 0,
        };
        track?.resources.push(item);
        resourcesByUrl.set(key, item);
      }
    }
  }

  return tracks.map((track) => ({
    ...track,
    resources: track.resources
      .sort((a, b) => (a.episodes[0]?.number ?? 0) - (b.episodes[0]?.number ?? 0))
      .map((resource, index) => ({ ...resource, step: index + 1 })),
  }));
}
