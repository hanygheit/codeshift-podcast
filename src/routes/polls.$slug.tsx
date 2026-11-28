import { createFileRoute, redirect } from "@tanstack/react-router";
import { PollView } from "@/components/poll-view";

export const Route = createFileRoute("/polls/$slug")({
  beforeLoad: ({ params, location }) => {
    if (location.pathname.endsWith("/results")) return;
    const mapped: Record<string, [string, string]> = {
      "ep003-agent-autonomy": ["ep003", "agent-autonomy"],
      "ep005-spot-the-bugs": ["ep005", "spot-the-bugs-r1"],
      "ep005-spot-the-bugs-final": ["ep005", "spot-the-bugs-r2"],
      "ep005-green-pr": ["ep005", "green-pr"],
      "ep005-green-pr-revote": ["ep005", "green-pr-revote"],
    };
    const poll = mapped[params.slug];
    if (poll)
      throw redirect({
        to: "/vote/$episodeId/$pollId",
        params: { episodeId: poll[0], pollId: poll[1] },
      });
  },
  head: ({ params }) => ({
    meta: [{ title: `CodeShift Poll — ${params.slug}` }, { name: "robots", content: "noindex" }],
  }),
  component: function PollBySlug() {
    const { slug } = Route.useParams();
    return <PollView slug={slug} />;
  },
});
