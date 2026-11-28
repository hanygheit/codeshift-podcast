import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/polls")({
  beforeLoad: () => {
    throw redirect({
      to: "/episodes/$slug/slides",
      params: { slug: "ep005" },
      search: { slide: "poll-spot-the-bugs", notice: "poll-host-moved" },
    });
  },
});
