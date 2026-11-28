import type { EpisodePollDefinition } from "./types";

const modules = import.meta.glob<{ default: EpisodePollDefinition[] }>("./ep*.ts", { eager: true });

export function getEpisodePolls(episodeId: string): EpisodePollDefinition[] {
  return modules[`./${episodeId}.ts`]?.default ?? [];
}

export function getEpisodePoll(episodeId: string, pollId: string) {
  return getEpisodePolls(episodeId).find((poll) => poll.id === pollId);
}
