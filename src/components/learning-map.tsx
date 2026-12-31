import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { EPISODES } from "@/content/episodes";
import {
  buildLearningMap,
  type LearningDifficulty,
  type LearningTrackId,
} from "@/lib/learning-map";
import { Button } from "@/components/ui/button";

const ALL_TRACKS = "all";
const ALL_VALUES = "all";
const DIFFICULTIES: LearningDifficulty[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "All levels",
  "Not specified",
];

export function LearningMap() {
  const tracks = useMemo(() => buildLearningMap(EPISODES), []);
  const [activeTrack, setActiveTrack] = useState<LearningTrackId | typeof ALL_TRACKS>(ALL_TRACKS);
  const [activeTopic, setActiveTopic] = useState<string>(ALL_VALUES);
  const [activeTag, setActiveTag] = useState<string>(ALL_VALUES);
  const [activeDifficulty, setActiveDifficulty] = useState<LearningDifficulty | typeof ALL_VALUES>(
    ALL_VALUES,
  );
  const [query, setQuery] = useState("");

  const freeResourceCount = tracks.reduce((count, track) => count + track.resources.length, 0);
  const episodeCount = new Set(
    tracks.flatMap((track) =>
      track.resources.flatMap((resource) => resource.episodes.map((episode) => episode.id)),
    ),
  ).size;
  const topics = [
    ...new Set(tracks.flatMap((track) => track.resources.flatMap((r) => r.topics))),
  ].sort();
  const tags = [
    ...new Set(tracks.flatMap((track) => track.resources.flatMap((r) => r.tags))),
  ].sort();
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);

  const visibleTracks = tracks
    .map((track, index) => ({ ...track, number: index + 1 }))
    .filter((track) => activeTrack === ALL_TRACKS || track.id === activeTrack)
    .map((track) => ({
      ...track,
      resources: track.resources.filter(
        (resource) =>
          (activeTopic === ALL_VALUES || resource.topics.some((topic) => topic === activeTopic)) &&
          (activeTag === ALL_VALUES || resource.tags.includes(activeTag)) &&
          (activeDifficulty === ALL_VALUES || resource.level === activeDifficulty) &&
          words.every((word) =>
            `${resource.title} ${resource.provider} ${resource.group} ${resource.topics.join(" ")} ${resource.tags.join(" ")} ${resource.episodes
              .map((episode) => `EP${String(episode.number).padStart(3, "0")} ${episode.title}`)
              .join(" ")}`
              .toLowerCase()
              .includes(word),
          ),
      ),
    }))
    .filter((track) => track.resources.length > 0);

  const visibleResourceCount = visibleTracks.reduce(
    (count, track) => count + track.resources.length,
    0,
  );
  const hasFilters =
    query.trim() !== "" ||
    activeTrack !== ALL_TRACKS ||
    activeTopic !== ALL_VALUES ||
    activeTag !== ALL_VALUES ||
    activeDifficulty !== ALL_VALUES;

  const clear = () => {
    setQuery("");
    setActiveTrack(ALL_TRACKS);
    setActiveTopic(ALL_VALUES);
    setActiveTag(ALL_VALUES);
    setActiveDifficulty(ALL_VALUES);
  };

  return (
    <section id="learning-maps" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14">
      <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="eyebrow">Learning maps</p>
          <h2 className="mt-2 text-2xl font-bold md:text-3xl">Choose a path. Learn for free.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Resources assembled from previous CodeShift episodes, automatically filtered to free
            access and grouped into practical learning collections, not a prescribed sequence.
            Difficulty is shown when the source provides it; otherwise it is marked as not
            specified.
          </p>
        </div>
        <p className="rounded-xl border bg-surface px-4 py-3 text-sm text-muted-foreground md:text-right">
          <strong className="block font-mono text-xl text-teal">{freeResourceCount}</strong>
          free resources across {episodeCount} episodes
        </p>
      </div>

      <div className="mt-7 flex flex-col gap-3 rounded-xl border bg-surface p-3 shadow-card md:flex-row md:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search the learning map</span>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a course, topic, provider or episode..."
            className="h-10 w-full rounded-lg border bg-card pl-9 pr-3 text-sm"
          />
        </label>
        <select
          aria-label="Learning track"
          value={activeTrack}
          onChange={(event) =>
            setActiveTrack(event.target.value as LearningTrackId | typeof ALL_TRACKS)
          }
          className="h-10 max-w-full rounded-lg border bg-card px-3 text-sm"
        >
          <option value={ALL_TRACKS}>All learning tracks</option>
          {tracks.map((track) => (
            <option key={track.id} value={track.id}>
              {track.title}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <select
          aria-label="Learning topic"
          value={activeTopic}
          onChange={(event) => setActiveTopic(event.target.value)}
          className="h-10 min-w-0 flex-1 rounded-lg border bg-card px-3 text-sm"
        >
          <option value={ALL_VALUES}>All topics</option>
          {topics.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
        <select
          aria-label="Learning tag"
          value={activeTag}
          onChange={(event) => setActiveTag(event.target.value)}
          className="h-10 min-w-0 flex-1 rounded-lg border bg-card px-3 text-sm"
        >
          <option value={ALL_VALUES}>All tags</option>
          {tags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
        <select
          aria-label="Difficulty level"
          value={activeDifficulty}
          onChange={(event) =>
            setActiveDifficulty(event.target.value as LearningDifficulty | typeof ALL_VALUES)
          }
          className="h-10 min-w-0 flex-1 rounded-lg border bg-card px-3 text-sm"
        >
          <option value={ALL_VALUES}>All difficulty levels</option>
          {DIFFICULTIES.map((difficulty) => (
            <option key={difficulty} value={difficulty}>
              {difficulty}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground" role="status">
          Showing {visibleResourceCount} of {freeResourceCount} free resources
        </p>
        {hasFilters && visibleTracks.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clear}>
            Reset learning map
          </Button>
        )}
      </div>

      {visibleTracks.length > 0 ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {visibleTracks.map((track) => (
            <article
              key={track.id}
              className="card-lift overflow-hidden rounded-2xl border bg-card"
            >
              <header className="border-b px-5 py-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-teal">
                      Learning path {String(track.number).padStart(2, "0")}
                    </p>
                    <h3 className="mt-1 text-lg font-bold">{track.title}</h3>
                  </div>
                  <span className="shrink-0 rounded-full border bg-secondary px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                    {track.resources.length} free
                  </span>
                </div>
                <p className="mt-2 text-sm leading-5 text-muted-foreground">{track.description}</p>
              </header>
              <div className="divide-y">
                {track.resources.map((resource) => (
                  <div
                    key={resource.url}
                    className="flex items-start justify-between gap-4 px-5 py-3 transition-colors hover:bg-secondary/40"
                  >
                    <span className="min-w-0">
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1 text-sm font-semibold hover:text-teal"
                      >
                        <span className="mr-1 rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                          Resource {String(resource.step).padStart(2, "0")}
                        </span>
                        {resource.title}
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                      </a>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {resource.provider} · {resource.level}
                      </span>
                      <span className="mt-1 flex flex-wrap gap-1.5">
                        {resource.episodes.map((episode) => (
                          <Link
                            key={episode.id}
                            to="/episodes/$slug"
                            params={{ slug: episode.id }}
                            className="font-mono text-[10px] text-primary hover:underline"
                          >
                            EP{String(episode.number).padStart(3, "0")}
                          </Link>
                        ))}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed py-10 text-center">
          <p className="font-semibold">No free resources match this view</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try another topic or clear the filters.
          </p>
          <Button variant="outline" size="sm" className="mt-4" onClick={clear}>
            Reset learning map
          </Button>
        </div>
      )}
    </section>
  );
}
