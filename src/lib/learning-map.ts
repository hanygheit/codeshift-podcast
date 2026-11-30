import type { Episode } from "@/content/types";

export type LearningTrackId = "fundamentals" | "architecture" | "ai" | "security" | "career";

export interface LearningMapResource {
  title: string;
  provider: string;
  url: string;
  episodeId: string;
  episodeNumber: number;
  episodeTitle: string;
  group: string;
}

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
  if (/package 04|ai|agent|llm|generative/.test(label)) return "ai";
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

export function buildLearningMap(episodes: Episode[] = []): LearningMapTrack[] {
  const tracks = LEARNING_TRACKS.map((track) => ({
    ...track,
    resources: [] as LearningMapResource[],
  }));
  const seen = new Set<string>();

  for (const episode of episodes) {
    for (const group of episode.brief?.resourceGroups ?? []) {
      for (const resource of group.items) {
        if (resource.access !== "Free") continue;

        const key = resource.url.trim();
        if (seen.has(key)) continue;
        seen.add(key);

        const trackId = classifyTrack(episode, group.label);
        const track = tracks.find((item) => item.id === trackId);
        track?.resources.push({
          title: resource.title,
          provider: resource.provider,
          url: resource.url,
          episodeId: episode.id,
          episodeNumber: episode.number,
          episodeTitle: episode.shortTitle,
          group: group.label,
        });
      }
    }
  }

  return tracks.map((track) => ({
    ...track,
    resources: track.resources.sort(
      (a, b) => a.episodeNumber - b.episodeNumber || a.title.localeCompare(b.title),
    ),
  }));
}
