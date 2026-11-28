import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

type OpenPoll = { episodeId: string; pollId: string; title: string };

export const Route = createFileRoute("/poll")({
  head: () => ({
    meta: [
      { title: "Live Audience Poll — CodeShift" },
      { name: "description", content: "Join an open CodeShift audience poll." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OpenPolls,
});

function OpenPolls() {
  const [polls, setPolls] = useState<OpenPoll[]>();
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const reply = await fetch("/api/episode-live-polls?mode=open-list");
        if (!reply.ok) throw new Error("Open polls unavailable");
        const data = (await reply.json()) as { polls: OpenPoll[] };
        if (active) {
          setPolls(data.polls);
          setError(false);
        }
      } catch (reason) {
        console.error("Open polls could not be loaded", reason);
        if (active) setError(true);
      }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 2000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);
  return (
    <main className="poll-page">
      <header className="poll-brand">
        <a className="poll-brand-name" href="/">
          CodeShift
        </a>
      </header>
      <section className="poll-card">
        <h1>Open episode polls</h1>
        {error && <p role="status">Results reconnecting…</p>}
        {!polls ? (
          <p>Loading polls…</p>
        ) : polls.length === 0 ? (
          <p>No polls are open right now.</p>
        ) : (
          <ul>
            {polls.map((poll) => (
              <li key={`${poll.episodeId}:${poll.pollId}`} className="mt-4">
                <a className="text-teal underline" href={`/vote/${poll.episodeId}/${poll.pollId}`}>
                  {poll.episodeId.toUpperCase()} · {poll.title}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
