import { useEffect, useState } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { EPISODES, pad } from "@/content/episodes";
import { getLastEpisodeId } from "@/lib/episode-progress";

export function ContinueEpisode() {
  const [lastEpisodeId, setLastEpisodeId] = useState<string | null>(null);

  useEffect(() => {
    setLastEpisodeId(getLastEpisodeId());
  }, []);

  const episode = EPISODES.find((item) => item.id === lastEpisodeId);
  if (!episode) return null;

  return (
    <section className="mx-auto max-w-6xl px-5 pt-8" aria-label="Continue learning">
      <Link
        to="/episodes/$slug"
        params={{ slug: episode.slug }}
        className="group flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-card transition-colors hover:border-primary/50 sm:flex-row sm:items-center"
      >
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
          <BookOpen className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="eyebrow">Continue where you left off</span>
          <span className="mt-1 block font-mono text-xs text-teal">EP{pad(episode.number)}</span>
          <span className="mt-1 block font-semibold group-hover:text-primary">{episode.title}</span>
          <span className="mt-1 block text-sm text-muted-foreground">{episode.summary}</span>
        </span>
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
          Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </Link>
    </section>
  );
}
