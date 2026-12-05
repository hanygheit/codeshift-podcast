---
name: episode-poll
description: Add a live audience poll to a CodeShift episode with the episode live-poll system (src/content/polls/epNNN.ts + pollId on a slide, host controls on the slide, /vote/<episode>/<poll>, /poll list), and tell the host how to run it during the live show. Use when an episode needs audience voting, when preparing poll questions/options or a "spot the bugs" style challenge, or when the host asks how to run or reset a poll.
argument-hint: "[epNNN] [poll question]"
---

# Episode poll

The poll system is **finished and reusable** — an episode poll is content, not a feature. Read the
"Polls" section of `CLAUDE.md` first. New episodes use only the **episode live-poll** system below;
never add rows to the legacy `polls` table, `/admin/polls`, `EPISODE_POLLS` or `ep.livePolls`.

## How the system works

| Piece | Where | Notes |
| --- | --- | --- |
| Definitions | `src/content/polls/epNNN.ts` | Default export `EpisodePollDefinition[]`; auto-discovered by `src/content/polls/index.ts` |
| Type | `src/content/polls/types.ts` | `id`, `title`, `question`, `options`, `multiSelect`, `explanations`, optional `correctOptionIds`, `code`, `highlightLines`, `bonus`, `compareWith`, `presentation`, `archived` |
| Slide hook | `pollId` on a `BriefPage` | `DeckPlayer` overlays `EpisodeLivePollPanel` (QR, live counts, 🔑 Host menu) |
| Audience | `/vote/epNNN/<pollId>` | QR on the slide; `/poll` (permanent QR) lists all currently open polls |
| Episode page | `EpisodeLivePollList` | Lists every unarchived poll of the episode, automatically |
| Refresh | `useVisibleInterval` | Paused while the tab is hidden; slide 2 s while open / 30 s idle; episode page 10 s / 60 s; vote page 5 s until locked in |
| API | `src/routes/api/episode-live-polls.ts` → `src/lib/episode-live-poll.server.ts` | Supabase RPCs via the public client |
| Storage | `episode_poll_state`, `episode_poll_votes` (migration `20261128210000_episode_live_polls.sql`) | Key `epNNN:<pollId>`; already applied — **no migration per episode** |

Validation (server + RPC): poll id `^[a-z0-9]+(-[a-z0-9]+)*$`, option ids `^[a-z0-9-]{1,32}$`,
unique, 1–20 per vote; single-select polls accept exactly one option.

Results and answers are returned only with the host PIN, after the host presses **End live**, or after
the scheduled end (`scheduledDate` 19:00 Cairo + `durationMinutes`, default 90). Voting stays open
until the host pauses it. Percentages use voters as the denominator (multi-select totals exceed 100%).

**Honest limits — say them to the user when relevant:** the host PIN (`HOST_PIN` in
`src/lib/episode-live-poll.ts`, also in the migration and README) is a public soft gate, and voter IDs
are generated in the browser. Anyone determined can control a poll or vote repeatedly. Treat results as
a show-of-hands, never as data to publish as fact.

## 1. Design the poll

- **Opinion poll** (EP003 `agent-autonomy`): one question that splits the audience, 3–4 options along
  one axis, no `correctOptionIds`, `explanations: {}`.
- **Challenge** (EP005 `spot-the-bugs-r1`): a question with right answers — `correctOptionIds`, an
  `explanations` entry per option, optional `code` lines, `highlightLines`, `bonus` notes,
  `multiSelect: true` if several answers are right. Include decoys and say so in their explanations.
  If the slide itself draws the code (EP005), set `presentation.slideCode` to the listing's slide
  geometry (`x`, `width`, `y` of line 1, `lineHeight`, `answerY` for the explanation box) so the reveal
  highlights lines on the slide; `presentation.revealOnly` hides "Show results" / "Before vs After";
  `presentation.revealLabel` renames the reveal button.
- **Re-vote** later in the show: a second definition with `compareWith: "<first poll id>"`; the panel
  shows before/after.
- Ids: kebab-case, stable once published (`/vote/` URLs and stored votes use them). Option ids `a`,
  `b`, `c`… Labels ≤ ~60 chars.
- Never invent facts in explanations; for code challenges, mark the code as illustrative.
- Show the user the ids, questions, options (and answers) for approval before writing files.

## 2. Add the definitions — `src/content/polls/epNNN.ts`

```ts
import type { EpisodePollDefinition } from "./types";

const polls: EpisodePollDefinition[] = [
  {
    id: "agent-trust",
    title: "How Far Would You Trust the Agent?",
    question: "How much autonomy would you give an AI coding agent on a real project today?",
    options: [
      { id: "a", label: "A — Suggest code only" },
      { id: "b", label: "B — Implement on a branch" },
    ],
    multiSelect: false,
    explanations: {},
  },
];

export default polls;
```

**Every unarchived definition must be on exactly one slide** — `src/test/episode-poll-coverage.test.ts`
enforces it for every episode. To retire a poll that may already have votes, set `archived: true`
(EP005's `green-pr`/`green-pr-revote`): it leaves the episode page and `/poll` but its `/vote` link and
stored votes keep working. Never delete such a definition.

## 3. The poll slide

Add `pollId: "<id>"` to the brief page that asks the question. The browser overlay occupies the
**right third of the slide** (from x ≈ 1258 to 1882, y ≈ 248 to 1004 in 1920×1080 coordinates), so
the slide's own content must stay in the left ~1200 px. The PDF shows the slide without the overlay,
so the slide must still read well on paper (question + options).

**Current gap — ask the user before choosing:** no shared layout keeps the right third clear. A plain
`matrix` page spans the full width and would be covered by the overlay. Options:
1. A `canvas` page drawn by the episode's `src/content/epNNN-presentation.ts` (EP004/EP005 pattern;
   Draw kit in `src/lib/deck-draw.ts`): title, question and options in x 56–1200, and a `link` node to
   `https://codeshift-podcast.lovable.app/vote/epNNN/<pollId>` so the PDF has a clickable way in.
2. Generalise `src/content/live-poll-slide.ts` (today it links to the legacy `/poll` and
   `/polls/<slug>/results`) into a renderer for `pollId` slides. This is shared code: snapshot
   `buildDeck(ep).map((s) => s.nodes)` for EP001–EP005 first, prove they are unchanged after, and
   bump `DECK_DESIGN_VERSION` only if shared output changed.

Keep `entries` = the options (`title` = label) — the panel uses them as a fallback while loading.

## 4. Tests

Already automatic for every registered episode: slide ↔ poll coverage
(`episode-poll-coverage.test.ts`) and ids/answers/explanations/compareWith validity
(`episode-live-poll-content.test.ts` — add the new `epNNN` import to its list).
In `src/test/epNNN.test.ts`, add: the poll slide's nodes stay inside x ≤ 1200 (except header/footer)
and its `/vote/` link is present. Existing suites (`episode-live-poll*.test.ts`,
`poll-refresh.test.tsx`, `live-poll-slide.test.ts`, `spot-the-bugs.test.tsx`) must stay green.

## 5. Run of show (tell the host)

1. Open `/episodes/epNNN/slides?slide=<poll slide id>` → **🔑 Host** → enter the PIN (kept for the
   browser session).
2. **Open** voting; the audience scans the slide QR (or uses `/poll`). Counts refresh every 2 s
   on the slide (voters' phones check every 5 s).
3. **Pause** to stop voting; **Reveal** to step through answers (challenges); **Reset** returns the
   poll to preview without deleting votes.
4. At the end of the show, **End live** makes results and answers public for every poll of the
   episode; otherwise that happens automatically at the scheduled end. Pause polls you want closed —
   voting otherwise stays open after the show.
