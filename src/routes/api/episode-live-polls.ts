import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/episode-live-polls")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const { readEpisodeLivePoll } = await import("@/lib/episode-live-poll.server");
          return await readEpisodeLivePoll(request);
        } catch (error) {
          console.error("Episode live poll read failed", error);
          return Response.json({ error: "Results reconnecting…" }, { status: 503 });
        }
      },
      POST: async ({ request }) => {
        try {
          const { mutateEpisodeLivePoll } = await import("@/lib/episode-live-poll.server");
          return await mutateEpisodeLivePoll(request);
        } catch (error) {
          console.error("Episode live poll update failed", error);
          return Response.json({ error: "Voting is temporarily unavailable." }, { status: 503 });
        }
      },
    },
  },
});
