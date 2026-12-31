import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Youtube } from "lucide-react";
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
        <div className="relative mx-auto max-w-6xl px-5 py-10 md:py-14">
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
            <p className="mt-5 text-sm text-muted-foreground">
              Hosted by {HOSTS.map((host) => host.name).join(" and ")}.{" "}
              <Link to="/about" hash="hosts" className="font-semibold text-primary hover:underline">
                Meet the hosts
              </Link>
            </p>
          </div>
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
