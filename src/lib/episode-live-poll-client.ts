import type { EpisodePollPresentation } from "@/content/polls/types";

export type LivePollState = {
  status: "closed_preview" | "open" | "paused";
  revealed: boolean;
  liveEnded: boolean;
};
export type LivePollPublic = {
  id: string;
  title: string;
  question: string;
  code?: string[];
  options: { id: string; label: string }[];
  multiSelect: boolean;
  hasAnswers: boolean;
  compareWith?: string;
  presentation?: EpisodePollPresentation;
};
export type LivePollResults = {
  total: number;
  exactCorrectPercent: number;
  options: { id: string; count: number; percent: number }[];
};
export type LivePollAnswers = {
  correctOptionIds: string[];
  explanations: Record<string, string>;
  highlightLines: Record<string, number[]>;
  bonus: string[];
};
export type LivePollSnapshot = {
  poll: LivePollPublic;
  state: LivePollState;
  ended: boolean;
  results?: LivePollResults;
  answers?: LivePollAnswers;
};

export async function fetchLivePoll(
  episodeId: string,
  pollId: string,
  mode?: "results" | "answers",
  pin?: string,
): Promise<LivePollSnapshot> {
  const query = new URLSearchParams({ episodeId, pollId });
  if (mode) query.set("mode", mode);
  if (pin) query.set("pin", pin);
  const response = await fetch(`/api/episode-live-polls?${query}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Results reconnecting…");
  return data as LivePollSnapshot;
}

export async function livePollAction(
  episodeId: string,
  pollId: string,
  action: string,
  extra: Record<string, unknown> = {},
) {
  const response = await fetch("/api/episode-live-polls", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ episodeId, pollId, action, ...extra }),
  });
  const data = (await response.json()) as {
    error?: string;
    state?: LivePollState;
    optionIds?: string[];
    authorized?: boolean;
  };
  if (!response.ok) throw new Error(data.error ?? "Voting is temporarily unavailable.");
  return data;
}
