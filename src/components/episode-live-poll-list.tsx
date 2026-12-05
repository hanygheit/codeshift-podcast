import { useEffect, useState } from "react";
import { EpisodeLivePollPanel } from "./episode-live-poll-panel";

export function EpisodeLivePollList({ episodeId }: { episodeId: string }) {
  const [polls, setPolls] = useState<{ id: string; title: string }[]>([]);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    fetch(`/api/episode-live-polls?${new URLSearchParams({ episodeId, mode: "list" })}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Poll list unavailable");
        return response.json() as Promise<{ polls: { id: string; title: string }[] }>;
      })
      .then((data) => {
        if (active) setPolls(data.polls);
      })
      .catch((reason) => {
        console.error("Episode poll list failed", reason);
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [episodeId]);
  if (!polls.length && !error) return null;
  return (
    <section className="mt-10 border-t pt-7">
      <h2 className="text-2xl font-semibold">🗳️ Episode polls</h2>
      {error && <p>Polls are temporarily unavailable.</p>}
      {polls.map((poll) => (
        <div key={poll.id} id={`poll-${poll.id}`} className="mt-5">
          <h3 className="text-lg font-semibold">{poll.title}</h3>
          <a className="text-teal underline" href={`/vote/${episodeId}/${poll.id}`}>
            Vote
          </a>
          <EpisodeLivePollPanel
            episodeId={episodeId}
            pollId={poll.id}
            hostControls={false}
            liveRefreshMs={10_000}
            idleRefreshMs={60_000}
          />
        </div>
      ))}
    </section>
  );
}
