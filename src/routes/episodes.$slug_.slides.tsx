import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { useEffect } from "react";
import { DeckPlayer, ExportDeck } from "@/components/deck/deck-player";
import { SiteHeader } from "@/components/site";
import { getEpisode, pad } from "@/content/episodes";
import { recordLastEpisode } from "@/lib/episode-progress";
import { PresenterView } from "@/components/deck/presenter-view";

export const Route = createFileRoute("/episodes/$slug_/slides")({
  validateSearch: z.object({
    slide: z.string().optional().catch(undefined),
    export: z.coerce.number().optional().catch(undefined),
    notice: z.string().optional().catch(undefined),
    presenter: z.coerce.boolean().optional().catch(undefined),
  }),
  loader: ({ params }) => {
    const ep = getEpisode(params.slug);
    if (!ep) throw notFound();
    return { slug: ep.slug };
  },
  head: ({ params, loaderData }) => {
    const ep = loaderData ? getEpisode(loaderData.slug) : undefined;
    if (!ep) return { meta: [{ title: "Slides unavailable — CodeShift" }, { name: "robots", content: "noindex" }] };
    const kind = ep.brief?.packages ? "Developer Learning Playbook" : "Executive Summary";
    const title = `EP${pad(ep.number)} ${kind} — CodeShift Slides`;
    const desc = `Slide-by-slide ${kind.toLowerCase()} for “${ep.title}” — key lessons, action items and learning resources.`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:url", content: `https://codeshift-podcast.lovable.app/episodes/${params.slug}/slides` },
        { name: "twitter:card", content: "summary_large_image" },
        ...(ep.thumbnail.startsWith("https://") ? [{ property: "og:image", content: ep.thumbnail }, { name: "twitter:image", content: ep.thumbnail }] : []),
      ],
      links: [{ rel: "canonical", href: `https://codeshift-podcast.lovable.app/episodes/${params.slug}/slides` }],
    };
  },
  component: Slides,
});

function Slides() {
  const { slug } = Route.useLoaderData();
  const s = Route.useSearch();
  const ep = getEpisode(slug);
  const episodeId = ep?.id;
  useEffect(() => {
    if (episodeId) recordLastEpisode(episodeId);
  }, [episodeId]);
  if (!ep) return null;
  if (s.presenter) {
    return (
      <div className="min-h-screen">
        <div className="presentation-site-header">
          <SiteHeader />
        </div>
        <PresenterView ep={ep} slideId={s.slide ?? undefined} />
      </div>
    );
  }
  if (s.export) return <ExportDeck ep={ep} />;
  return (
    <div className="min-h-screen">
      <div className="presentation-site-header">
        <SiteHeader />
      </div>
      {s.notice === "poll-host-moved" && (
        <p className="p-3 text-center" role="status">Poll host controls have moved to the presentation slide.</p>
      )}
      <DeckPlayer ep={ep} slideId={s.slide} />
    </div>
  );
}
