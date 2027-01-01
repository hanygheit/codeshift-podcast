import { createFileRoute, redirect } from "@tanstack/react-router";
import { PollView } from "@/components/poll-view";
import { pollResultsSearchSchema } from "@/lib/poll-results-search";

export const Route = createFileRoute("/polls/$slug/results")({
  beforeLoad: ({ params }) => {
    if (params.slug === "ep005-green-pr" || params.slug === "ep005-green-pr-revote") {
      throw redirect({ href: `/episodes/ep005#poll-${params.slug.slice(6)}` });
    }
    const mapped: Record<string, [string, string]> = {
      "ep003-agent-autonomy": ["ep003", "live-poll"],
      "ep005-spot-the-bugs": ["ep005", "poll-spot-the-bugs"],
      "ep005-spot-the-bugs-final": ["ep005", "poll-spot-the-bugs-final"],
    };
    const poll = mapped[params.slug];
    if (poll)
      throw redirect({
        to: "/episodes/$slug/slides",
        params: { slug: poll[0] },
        search: { slide: poll[1] },
      });
  },
  validateSearch: pollResultsSearchSchema,
  head: () => ({
    meta: [{ title: "Live Poll Results — CodeShift" }, { name: "robots", content: "noindex" }],
  }),
  component: function PollResults() {
    const { slug } = Route.useParams();
    const { host } = Route.useSearch();
    return <PollView slug={slug} hostMode={host === true || host === "true"} />;
  },
});
