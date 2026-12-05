import { z } from "zod";
import { EPISODES, getEpisode } from "@/content/episodes";
import { getEpisodePoll, getEpisodePolls } from "@/content/polls";
import { supabase } from "@/integrations/supabase/client";
import { HOST_PIN, percentage, pollKey, scheduledEnd } from "./episode-live-poll";

const stateSchema = z.object({
  status: z.enum(["closed_preview", "open", "paused"]),
  revealed: z.boolean(),
  liveEnded: z.boolean(),
});
const resultSchema = z.object({
  total: z.number(),
  exactCorrect: z.number(),
  counts: z.record(z.string(), z.number()),
});
const voteSchema = z.object({
  episodeId: z.string(),
  pollId: z.string(),
  action: z.enum(["vote", "open", "pause", "reset", "reveal", "end-live", "verify-pin"]),
  pin: z.string().optional(),
  voterId: z.string().optional(),
  optionIds: z.array(z.string()).optional(),
});

function response(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function record(episodeId: string, pollId: string) {
  const episode = getEpisode(episodeId);
  const poll = episode && getEpisodePoll(episode.id, pollId);
  return episode && poll ? { episode, poll, key: pollKey(episode.id, poll.id) } : null;
}

/** Polls shown on the episode page and `/poll`; archived ones stay reachable by direct link only. */
function listedPolls(episodeId: string) {
  return getEpisodePolls(episodeId).filter((poll) => !poll.archived);
}

async function state(key: string) {
  const { data, error } = await supabase.rpc("episode_poll_get_state", { p_poll_key: key });
  if (error) throw error;
  return stateSchema.parse(data);
}

async function validPin(pin: string) {
  const { data, error } = await supabase.rpc("episode_poll_verify_pin", { p_pin: pin });
  if (error) throw error;
  return data === true;
}

export async function readEpisodeLivePoll(request: Request) {
  const params = new URL(request.url).searchParams;
  if (params.get("mode") === "open-list") {
    const definitions = EPISODES.flatMap((episode) =>
      listedPolls(episode.id).map((poll) => ({
        episodeId: episode.id,
        pollId: poll.id,
        title: poll.title,
      })),
    );
    const snapshots = await Promise.all(
      definitions.map((poll) => state(pollKey(poll.episodeId, poll.pollId))),
    );
    return response({
      polls: definitions.filter((_, index) => snapshots[index]?.status === "open"),
    });
  }
  if (params.get("mode") === "list") {
    const episode = getEpisode(params.get("episodeId") ?? "");
    if (!episode) return response({ error: "Episode not found." }, 404);
    return response({
      polls: listedPolls(episode.id).map(({ id, title }) => ({ id, title })),
    });
  }
  const found = record(params.get("episodeId") ?? "", params.get("pollId") ?? "");
  if (!found) return response({ error: "Poll not found." }, 404);
  const { episode, poll, key } = found;
  const snapshot = await state(key);
  const ended =
    snapshot.liveEnded ||
    Date.now() >= scheduledEnd(episode.scheduledDate, episode.durationMinutes);
  const pin = params.get("pin") ?? "";
  const authorized = ended || (pin !== "" && (await validPin(pin)));
  const { id, title, question, code, options, multiSelect, compareWith, presentation } = poll;
  const data = {
    poll: {
      id,
      title,
      question,
      code,
      options,
      multiSelect,
      compareWith,
      presentation,
      hasAnswers: !!poll.correctOptionIds?.length,
    },
    state: snapshot,
    ended,
  };
  const mode = params.get("mode");
  if (mode !== "results" && mode !== "answers") return response(data);
  if (!authorized) return response({ error: "Host PIN required." }, 403);
  if (mode === "answers")
    return response({
      ...data,
      answers: {
        correctOptionIds: poll.correctOptionIds ?? [],
        explanations: poll.explanations,
        highlightLines: poll.highlightLines ?? {},
        bonus: poll.bonus ?? [],
      },
    });
  const { data: raw, error } = await supabase.rpc("episode_poll_results", {
    p_poll_key: key,
    p_correct_option_ids: poll.correctOptionIds ?? [],
    p_pin: HOST_PIN,
  });
  if (error) throw error;
  const result = resultSchema.parse(raw);
  return response({
    ...data,
    results: {
      total: result.total,
      exactCorrectPercent: percentage(result.exactCorrect, result.total),
      options: options.map((option) => ({
        id: option.id,
        count: result.counts[option.id] ?? 0,
        percent: percentage(result.counts[option.id] ?? 0, result.total),
      })),
    },
  });
}

export async function mutateEpisodeLivePoll(request: Request) {
  const parsed = voteSchema.safeParse(await request.json());
  if (!parsed.success) return response({ error: "Invalid request." }, 400);
  const { episodeId, pollId, action, pin = "", voterId = "", optionIds = [] } = parsed.data;
  const found = record(episodeId, pollId);
  if (!found) return response({ error: "Poll not found." }, 404);
  const { poll, key } = found;
  if (action === "verify-pin")
    return (await validPin(pin))
      ? response({ authorized: true })
      : response({ error: "Wrong PIN" }, 401);
  if (action === "vote") {
    if (
      !/^[A-Za-z0-9-]{16,100}$/.test(voterId) ||
      !optionIds.length ||
      (!poll.multiSelect && optionIds.length !== 1) ||
      new Set(optionIds).size !== optionIds.length ||
      optionIds.some((id) => !poll.options.some((option) => option.id === id))
    )
      return response({ error: "Choose valid answers." }, 400);
    const { data, error } = await supabase.rpc("episode_poll_vote", {
      p_poll_key: key,
      p_voter_id: voterId,
      p_option_ids: optionIds,
    });
    if (error?.message === "poll_not_open") return response({ error: "Voting is not open." }, 409);
    if (error) throw error;
    return response(data);
  }
  const { data, error } = await supabase.rpc("episode_poll_host_action", {
    p_poll_key: key,
    p_action: action,
    p_pin: pin,
  });
  if (error?.message === "wrong_pin") return response({ error: "Wrong PIN" }, 401);
  if (error) throw error;
  return response({ state: stateSchema.parse(data) });
}
