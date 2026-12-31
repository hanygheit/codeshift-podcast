import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Linkedin, Youtube } from "lucide-react";
import { ContinueEpisode } from "@/components/continue-episode";
import { UpcomingEpisode } from "@/components/upcoming-episode";
import { EPISODES, formatDate, pad } from "@/content/episodes";
import { archiveSearchSchema } from "@/lib/archive";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { ExtLink } from "@/components/site";
import { HOSTS, SITE } from "@/content/site";

export const Route = createFileRoute("/")({
  validateSearch: (s) => archiveSearchSchema.parse(s),
  beforeLoad: ({ location, search }) => {
    if (location.hash === "learning-maps") {
      throw redirect({ href: "/learning#learning-maps" });
    }
    if (location.hash === "hosts") {
      throw redirect({ href: "/about#hosts" });
    }
    if (Object.values(search).some((value) => value != null)) {
      throw redirect({ to: "/episodes", search });
    }
  },
  head: () => ({
    meta: [
      { title: "CodeShift Podcast — Software Engineering in the AI Era" },
      { name: "description", content: SITE.description },
      { property: "og:title", content: "CodeShift Podcast — Think Beyond the Code." },
      { property: "og:description", content: SITE.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({
      "@context": "https://schema.org", "@type": "PodcastSeries", name: "CodeShift",
      description: SITE.description, inLanguage: "ar-EG", sameAs: [SITE.facebook, SITE.youtube],
    }) }],
  }),
  component: Home,
});

function Home() {
  return (
    <PageShell>
      <section className="relative overflow-hidden border-b" data-home-hero>
        <div className="pointer-events-none absolute inset-0 bg-hero" />
        <div className="pointer-events-none absolute inset-0 hero-grid opacity-40" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-7 px-5 py-8 md:grid-cols-2 md:gap-8 md:py-10 lg:gap-12">
          <div>
            <p className="eyebrow">WEEKLY ARABIC TECH PODCAST</p>
            <h1 className="mt-3 max-w-xl text-3xl font-bold leading-[1.12] sm:text-4xl lg:text-[40px]">
              Software Engineering in the <span className="marker text-primary">AI Era.</span>
            </h1>
            <p className="mt-3 font-mono text-sm text-teal">Think Beyond the Code.</p>
            <p className="mt-3 max-w-lg text-base leading-6 text-muted-foreground">
              Practical conversations on software engineering, architecture, AI-native development, coding agents, and developer growth.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-11 bg-gradient-brand px-5 shadow-glow"><Link to="/episodes">Explore Episodes <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="outline" className="h-11 bg-card px-5"><ExtLink href={SITE.youtube}><Youtube /> Watch on YouTube</ExtLink></Button>
            </div>
          </div>

          <figure className="relative rounded-2xl shadow-pop">
            {/* Portrait card stays a dark island in both themes so the photo fade and captions keep their contrast. */}
            <div className="dark relative overflow-hidden rounded-2xl border bg-card">
              <div className="grid grid-cols-2">
                {HOSTS.map((h, i) => (
                  <div key={h.name} className={`relative aspect-[4/5] overflow-hidden md:aspect-auto md:h-[340px] ${i === 0 ? "border-r" : ""}`}>
                    <img src={h.photo} alt={`${h.name}, CodeShift co-host`} className="h-full w-full object-cover object-top" loading="eager" />
                  </div>
                ))}
              </div>
              <div className="h-8 sm:hidden" aria-hidden="true" />
              <div className="pointer-events-none absolute inset-0 bg-portrait-overlay" />
              <div className="absolute left-4 top-4 rounded-full border bg-background/70 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-teal backdrop-blur">
                Your hosts
              </div>
              <figcaption className="absolute inset-x-0 bottom-0 grid grid-cols-2">
                {HOSTS.map((h, i) => (
                  <div key={h.name} className="min-w-0 px-3 pb-6 lg:px-5 lg:pb-8">
                    <Waveform offset={i} />
                    <a href={h.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${h.name} on LinkedIn (opens in a new tab)`} className="mt-2 block w-fit font-display text-sm font-semibold text-foreground transition-colors hover:text-teal lg:text-lg">{h.name}</a>
                    <p className="mt-1 text-[11px] font-medium leading-snug text-muted-foreground sm:text-xs lg:text-sm">{h.heroTitle}</p>
                    <a href={h.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`View ${h.name}'s LinkedIn profile (opens in a new tab)`} className="mt-1 inline-flex min-h-9 items-center gap-1.5 text-[11px] font-semibold text-teal hover:underline sm:text-xs">
                      <Linkedin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> LinkedIn Profile <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                ))}
              </figcaption>
            </div>
          </figure>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
      </section>

      <UpcomingEpisode />
      <ContinueEpisode />

      <section id="explore" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-12">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">The latest conversations</p>
            <h2 className="mt-2 text-2xl font-bold">Latest episodes</h2>
          </div>
          <Link to="/episodes" className="text-sm font-semibold text-primary hover:underline">
            View All Episodes →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {EPISODES.slice(0, 3).map((episode) => (
            <article
              key={episode.id}
              className="overflow-hidden rounded-2xl border bg-card shadow-card"
            >
              <img
                src={episode.thumbnail}
                alt=""
                loading="lazy"
                className="aspect-video w-full object-cover"
              />
              <div className="p-4">
                <p className="font-mono text-xs text-teal">
                  EP{pad(episode.number)} · {formatDate(episode.scheduledDate)}
                </p>
                <h3 className="mt-2 line-clamp-2 min-h-12 font-semibold leading-snug">
                  {episode.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{episode.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild size="sm">
                    <Link to="/episodes/$slug" params={{ slug: episode.slug }}>
                      <BookOpen /> Episode details
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <ExtLink href={episode.youtubeUrl}>
                      <Youtube /> Watch
                    </ExtLink>
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-12">
        <div className="flex flex-col gap-4 rounded-2xl border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="eyebrow">Build your next skill</p>
            <h2 className="mt-2 text-xl font-bold">Explore practical learning paths</h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Find free resources across software fundamentals, AI engineering, and system design.
            </p>
          </div>
          <Button asChild variant="outline" className="shrink-0">
            <Link to="/learning">
              Explore learning <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </PageShell>
  );
}

const WAVE = [6, 12, 20, 9, 26, 16, 30, 12, 22, 8, 18, 28, 14, 24, 10, 20, 6, 16, 26, 12, 22, 9, 18, 30, 14, 8, 20, 12];
function Waveform({ offset }: { offset: number }) {
  return (
    <div className="pointer-events-none flex h-6 items-end gap-[2px] lg:gap-[3px]" aria-hidden="true" data-waveform>
      {WAVE.map((h, i) => (
        <span key={i} className="wave-bar w-[2px] rounded-full bg-gradient-to-t from-primary to-teal" style={{ height: h * 0.75, animationDelay: `${-((i % 7) * 0.16 + offset * 0.53)}s` }} />
      ))}
    </div>
  );
}
