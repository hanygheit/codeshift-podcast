import { describe, expect, it } from "vitest";
import { EPISODES } from "@/content/episodes";
import { EXECUTIVE_BRIEFS } from "@/content/executive-briefs";
import { getEpisodePoll, getEpisodePolls } from "@/content/polls";

describe("episode polls are wired to slides", () => {
  for (const episode of EPISODES) {
    const slidePollIds = (EXECUTIVE_BRIEFS[episode.id] ?? []).flatMap((page) =>
      page.pollId ? [page.pollId] : [],
    );
    const polls = getEpisodePolls(episode.id);
    if (!polls.length && !slidePollIds.length) continue;

    it(`${episode.id}: every slide pollId resolves to a defined, unarchived poll`, () => {
      for (const id of slidePollIds) {
        const poll = getEpisodePoll(episode.id, id);
        expect(poll, `${episode.id} slide pollId "${id}"`).toBeDefined();
        expect(poll?.archived, `${episode.id} poll "${id}" is archived`).not.toBe(true);
      }
    });

    it(`${episode.id}: every listed poll is on exactly one slide, archived polls on none`, () => {
      for (const poll of polls) {
        const uses = slidePollIds.filter((id) => id === poll.id).length;
        expect(uses, `${episode.id} poll "${poll.id}" slide count`).toBe(poll.archived ? 0 : 1);
      }
    });

    it(`${episode.id}: comparisons and slide-drawn code stay consistent`, () => {
      for (const poll of polls) {
        if (poll.compareWith)
          expect(getEpisodePoll(episode.id, poll.compareWith), poll.id).toBeDefined();
        if (poll.presentation?.slideCode) {
          expect(poll.code?.length, `${poll.id} draws code it does not define`).toBeGreaterThan(0);
          expect(poll.correctOptionIds?.length, `${poll.id} has nothing to reveal`).toBeGreaterThan(
            0,
          );
        }
      }
    });
  }
});
