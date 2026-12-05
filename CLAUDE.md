# CodeShift Podcast — Claude Code guide

CodeShift is a weekly Arabic tech podcast (live on YouTube, Saturdays 7:00 PM Cairo time) with an
English companion site: episode pages, an executive-brief presentation per episode, a server-generated
PDF of that presentation, curated resources, a home-page learning map built from those resources, and
optional live audience polls run from the presentation slides.

Published episodes: EP001–EP005 (EP005, 2026-11-28, "The Code Works. Is It Secure?", is the newest).

**The weekly job in this repo is adding the next episode.** The architecture for that already exists —
reuse it; do not build new routes, layouts or renderers for an episode.

@AGENTS.md

The imported AGENTS.md holds the binding architecture rules (Lovable sync, content model, deck model,
PDF pipeline, YouTube discovery). Everything below is how to apply them week to week.

## Weekly workflow (skills)

| When | Skill | What it does |
| --- | --- | --- |
| New topic arrives | `/new-episode` | End-to-end: intake → episode module → brief slides → resources → (poll) → tests → verify |
| Writing or reshaping slides | `/episode-slides` | Executive-brief pages, layout choice, capacity limits, live-session cover |
| Curating references | `/episode-resources` | Official/free-first resource groups, access labels, link verification |
| Episode needs an audience poll | `/episode-poll` | Add `src/content/polls/epNNN.ts` and a `pollId` on the poll slide; host runs it from the slide |
| Before any PR | `/verify-episode` | Tests, lint, build, deck/PDF checks, browser walk-through |
| Ready to publish / after the live | `/ship-episode` | Branch, README table, roadmap, PR; post-broadcast updates |

Subagents in `.claude/agents/`: `resource-researcher` (finds official resources for a topic),
`link-checker` (verifies every URL), `episode-reviewer` (editorial + model-consistency review),
`deck-qa` (slide density, overflow, PDF parity).

## Where episode content lives

| File | Role |
| --- | --- |
| `src/content/types.ts` | `Episode`, `EpisodeBrief`, `BriefResource`, `Topic`, `Audience` shapes |
| `src/content/epNNN.ts` | One module per new episode exporting `EPNNN: Episode` (latest pattern: `ep005.ts`) |
| `src/content/episodes.ts` | `EPISODES` array — import the module and add it first; routes, archive, sitemap, PDF, learning map all read this |
| `src/content/epNNN-slides.ts` | `EPNNN_BRIEF: BriefPage[]` — the episode's executive-brief pages, one module per episode |
| `src/content/executive-briefs.ts` | `EXECUTIVE_BRIEFS` map — register `epNNN: EPNNN_BRIEF`; EP001–EP003 pages are inline here; `BriefPage` type (incl. `pollId`) |
| `src/content/polls/epNNN.ts` | Optional. Default export `EpisodePollDefinition[]` — the episode's live polls; discovered automatically |
| `src/content/resources.ts` | Shared reusable `RESOURCES` referenced by `resourceIds` (optional) |
| `src/content/epNNN-presentation.ts` | Only for `canvas` diagram slides or other custom primitives (EP003–EP005 have one); needs a one-line `ep.id` hook in `buildDeck()` |
| `src/content/live-poll-slide.ts`, `ep005-bug-challenge-slide.ts` | Shared/EP005 poll slide renderers for the legacy `livePolls` path — do not copy for new episodes |
| `src/assets/*.asset.json` | Lovable-hosted artwork manifests (`url` is `/__l5e/assets-v1/...`) |
| `src/assets/deck-pdf-images.json` | Base64 JPEG derivatives keyed by artwork URL, embedded by the PDF backend |

How a deck is assembled (`buildDeck` in `src/lib/deck-model.ts`):
1. `cover` slide — live-session layout if `presentationCover` is set, otherwise title + artwork + watch CTA.
2. Every page in `EXECUTIVE_BRIEFS[ep.id]`, in order (fallback: generated summary/actions slides).
3. Resource directory slides built from `brief.resourceGroups` + `resourceIds` + `caseStudy.links`,
   de-duplicated by URL. Without `brief.packages` they split into two slides, `resources-1` and
   `references`, titled by `resourceSlideTitles`.
4. Episode presentation modules (`ep003`/`ep004`/`ep005-presentation.ts`) and poll renderers replace
   the nodes of their own slides only.
Slide numbering, header, footer and links are automatic. SVG (browser) and PDF (pdf-lib) render the
same primitives, so a content change needs no PDF work. Interactive poll panels are a browser-only
overlay (`DeckPlayer`); the PDF shows the slide underneath.

**Learning map** (home page, `src/lib/learning-map.ts`): every `Free` resource in every episode's
`brief.resourceGroups`, de-duplicated by URL and sorted into five tracks by the **group label**
(regex on words like security/OWASP, AI/agent/LLM, architecture/system, career/leadership,
foundation/programming), falling back to the episode's tags and topics. Optional `level` on a
resource sets its difficulty. Group labels therefore matter even though they are not shown on slides.

## Polls (only when an episode needs one)

There are three poll mechanisms. **New episodes use only the first.**

| Mechanism | Used by | Content | Run by |
| --- | --- | --- | --- |
| **Episode live polls** (current) | EP003, EP005 | `src/content/polls/epNNN.ts` + `pollId` on a `BriefPage` | Host controls on the slide |
| Open episode poll on the episode page | EP004 | `src/content/episode-polls.ts` (`EPISODE_POLLS`) | Always open |
| Legacy `polls` table | historical slugs | `/admin/polls`, `ep.livePolls` | `HOST_ADMIN_PIN` session |

Episode live polls, end to end:
- Definitions live in the repo (`EpisodePollDefinition`: `id`, `title`, `question`, `options`,
  `multiSelect`, `explanations`, optional `correctOptionIds`, `code`, `highlightLines`, `bonus`,
  `compareWith`, `presentation` for slide-drawn code and reveal-only controls, `archived`). Poll ids
  and option ids are lowercase kebab-case. Every unarchived poll is on exactly one slide
  (`src/test/episode-poll-coverage.test.ts`); retired polls get `archived: true` — never delete a
  poll that may have votes. The database
  (`episode_poll_state`, `episode_poll_votes`, migration `20261128210000_episode_live_polls.sql`,
  already applied) stores only state and votes under the key `epNNN:<pollId>`. **No migration per
  episode.**
- A slide with `pollId` gets `EpisodeLivePollPanel` overlaid in the browser: QR for
  `/vote/epNNN/<pollId>`, live counts, and a 🔑 Host menu (open / pause / reset / reveal /
  end live). The episode page lists the episode's unarchived polls (`EpisodeLivePollList`); `/poll`
  (permanent QR target — never regenerate `public/poll-qr.svg`) lists every poll that is open.
- All poll pages refresh through `useVisibleInterval` (`src/lib/use-visible-interval.ts`): nothing
  while the tab is hidden; slide panel 2 s while open or showing live results, else 30 s; episode
  page 10 s / 60 s; vote page 5 s until the voter locks in; `/poll` 5 s. Do not add a bare
  `setInterval` against the poll API — every call is a database RPC.
- Results and answers are hidden until the host PIN is entered, **End live** is pressed, or the
  scheduled end passes (`scheduledDate` 19:00 Cairo + `durationMinutes`, default 90).
- The host PIN `HOST_PIN` in `src/lib/episode-live-poll.ts` is a **public soft gate** (also in the
  migration and README), not a credential. Voter identity is a browser-generated ID — the results
  are not abuse-resistant. Do not describe them as secure, and do not put a real secret there.
- API: `src/routes/api/episode-live-polls.ts` → `src/lib/episode-live-poll.server.ts` (Supabase RPCs
  with the public client). Old `/polls/<slug>` links for EP003/EP005 redirect to `/vote/...`.

## Commands

The project uses Bun (`bun.lock`). If `bun` is not installed, the `npx` forms work with the existing
`node_modules`. After pulling, compare `package.json` with what is installed: when a dependency was
added or bumped and Bun is missing, install just those packages with
`npm install --no-save --no-package-lock <pkg>@<version>` — never create `package-lock.json`.

| Task | Bun | Fallback |
| --- | --- | --- |
| Install | `bun install --frozen-lockfile` | — |
| Dev server | `bun run dev` | `npx vite dev` |
| Tests | `bun run test` | `npx vitest run` |
| One test file | `bun run test src/test/deck.test.ts` | `npx vitest run src/test/deck.test.ts` |
| Typecheck (clean at baseline; `vite build` does not type-check) | `bunx tsc --noEmit` | `node node_modules/typescript/bin/tsc --noEmit` |
| Lint touched files | — | see below |
| Format touched files | — | `npx prettier --write <files>` |
| Build | `bun run build` | `npx vite build` |

**Lint baseline is not clean.** `eslint .` reports thousands of errors: on a Windows checkout
(`core.autocrlf=true`) nearly all are `Delete ␍` line-ending noise, and ~34 legacy files (including
`src/content/episodes.ts`) also have pre-existing Prettier/React-hooks findings. Do not "fix" them as
part of an episode. Lint only the files you created or edited, ignoring line endings:

```bash
npx eslint src/content/epNNN.ts src/content/epNNN-slides.ts src/test/epNNN.test.ts --rule '{"prettier/prettier":["error",{"endOfLine":"auto"}]}'
```

New files must be clean. In a legacy file such as `episodes.ts`, add no new findings and do not
reformat existing lines. Prettier: 100 columns, double quotes, trailing commas.
An `Insert ␍` finding on a line you just added to an existing file means that line got LF in a CRLF
working copy; git normalizes it on commit (`core.autocrlf=true`), so it is not a real finding.

## Rules that are easy to break

- **Never edit route components to add an episode.** Add records; `src/routes/*` render from content.
- **Never touch `src/routeTree.gen.ts`** — it is generated. `vite build`/`vite dev` may rewrite it with
  line-ending-only changes; restore those with `git checkout -- src/routeTree.gen.ts`.
- **Never hardcode the upcoming episode.** The home page reads it from YouTube (`getUpcomingLive`).
- **`youtubeVideoId` must be the real YouTube ID** — the library de-duplicates YouTube recordings
  against editorial records by this ID.
- **Do not change earlier episodes' content or output** while adding a new one. Their tests pin slide
  counts, ids, copy and links on purpose (only the archive "newest episode" assertions move forward).
- **Bump `DECK_DESIGN_VERSION`** in `src/lib/pdf.ts` only when shared layout, fonts or palette change.
  Content changes already invalidate the PDF cache through `contentVersion`.
- **Never invent facts, quotes, statistics or URLs.** Notes are editorial summaries, never transcripts.
  Every resource URL must be verified live before it ships.
- **Site copy is English**; the spoken podcast is Egyptian Arabic. Do not add Arabic copy unless asked.
- **Git:** the repo syncs with Lovable. Work on a branch (`epNNN/<short-slug>`), open a PR to `main`,
  never force-push, rebase or amend pushed commits, and never commit secrets (`.env` holds only
  publishable Supabase values and is managed by Lovable; `HOST_ADMIN_PIN`, `SUPABASE_SERVICE_ROLE_KEY`
  and YouTube keys live in Lovable Cloud → Secrets).
- **Other agents commit to `main` too** (Lovable's `gpt-engineer-app[bot]`, Copilot via PRs from
  `hanygheit-*` branches). Local `main` is often far behind: `git fetch` and branch from
  `origin/main`, never from a stale local `main` or an old episode branch.
- **Lovable-owned files:** keep `.lovable/` (e.g. `north-star/north-star.md`), `drizzle/`,
  `drizzle.config.ts` and `src/integrations/supabase/types.ts` as Lovable wrote them; never edit an
  applied migration in `supabase/migrations/` — add a new one, and tell the user it must be applied.
- **Institutional artwork** (ITI badge) stays in the footer via `SupportBadge` only.

## Definition of done for a weekly episode

- [ ] `src/content/epNNN.ts` exists, typed as `Episode`, registered in `EPISODES`.
- [ ] `src/content/epNNN-slides.ts` registered in `EXECUTIVE_BRIEFS`; shared layouts only; no overflow.
- [ ] Every resource URL verified; access labels honest (`Free` / `Free tier` / `Subscription`);
      group labels land the resources in the right learning-map track.
- [ ] If polled: `src/content/polls/epNNN.ts` + `pollId` on the slide; every unarchived poll is on one slide.
- [ ] Tests updated: new episode spec file, routing slug list, archive "newest episode" expectations.
- [ ] Tests, typecheck and build pass; new/edited files lint clean (see Commands).
- [ ] `/episodes/epNNN`, `/episodes/epNNN/slides` and the PDF download checked in the browser.
- [ ] README episode table and `roadmap.md` updated; PR opened against `main`.
