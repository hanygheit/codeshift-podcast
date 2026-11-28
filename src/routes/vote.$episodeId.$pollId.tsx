import { createFileRoute } from "@tanstack/react-router";
import { EpisodeLivePollVote } from "@/components/episode-live-poll-vote";

export const Route = createFileRoute("/vote/$episodeId/$pollId")({
  component: function Vote() {
    const { episodeId, pollId } = Route.useParams();
    return <EpisodeLivePollVote episodeId={episodeId} pollId={pollId} />;
  },
});
