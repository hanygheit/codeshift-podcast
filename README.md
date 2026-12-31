# CodeShift — Think Beyond the Code.

<p align="center">
  <img src="https://codeshift-podcast.lovable.app/__l5e/assets-v1/96d5f751-d155-443e-bbfb-fae5280ce89b/codeshift-logo.png" alt="CodeShift logo" width="160">
</p>

**CodeShift** is a weekly Arabic tech podcast and knowledge hub exploring software engineering in the AI era. It is for software developers, students, engineering leaders, and teams working out how AI is changing the craft.

Each conversation is paired with an episode page, an editorial summary, practical takeaways, a presentation, and curated learning resources. The podcast is conversational Egyptian Arabic; the written notes and resources are in English.

**Website:** [codeshift-podcast.lovable.app](https://codeshift-podcast.lovable.app) · **Schedule:** Saturdays at 7:00 PM Cairo time

## Features

- Browse editorial episodes alongside eligible public CodeShift recordings discovered on YouTube. YouTube-only recordings link to the video; they do not get an editorial episode page automatically.
- Read episode summaries, key takeaways, and action items, then follow curated resources and references.
- Open responsive, fullscreen-friendly presentations. Slide position is URL-driven, so links can be shared and browser Back preserves navigation.
- Use the presentation's reading view on any screen, or present vector slides in the site's selected light or dark theme.
- Download presentation PDFs generated on the server from the same slide model and selected theme as the on-site presentation. PDFs include selectable text and linked references.
- Search by keyword, episode number, or topic; filter by topic, audience, or year; sort results and navigate paginated lists.
- Use the site on desktop and mobile, including an adaptive reading layout for presentation content on portrait phones.
- Run reusable anonymous audience polls at `/poll`, manage polls at `/admin/polls`, and display protected live results at `/polls/<slug>/results`.

## Episodes

The editorial records currently define these episode pages. Dates are the scheduled dates in the content; each YouTube link is the configured live/replay URL, not a guarantee that a replay is available.

| Episode                                                                      | Scheduled date    | Episode page                                                                | YouTube                                            |
| ---------------------------------------------------------------------------- | ----------------- | --------------------------------------------------------------------------- | -------------------------------------------------- |
| EP001 — If AI Can Write the Code, What Should Developers Learn Now?          | October 17, 2026  | [Summary & resources](https://codeshift-podcast.lovable.app/episodes/ep001) | [Watch](https://www.youtube.com/live/bJTXs9y39Lw)  |
| EP002 — The New Developer Playbook: What to Learn in the AI Era              | October 24, 2026  | [Summary & resources](https://codeshift-podcast.lovable.app/episodes/ep002) | [Watch](https://www.youtube.com/live/CohumEwctE4)  |
| EP003 — From Prompt to Pull Request: Working with AI Coding Agents           | October 31, 2026  | [Summary & resources](https://codeshift-podcast.lovable.app/episodes/ep003) | [Watch](https://youtube.com/live/u114p0sd86I)      |
| EP004 — Inside Software Architecture: How Real Systems Work                  | November 14, 2026 | [Summary & resources](/episodes/ep004)                                      | [Watch via episode](/episodes/ep004)               |
| EP005 — The Code Works. Is It Secure? Secure Coding in the AI Era            | November 28, 2026 | [Summary & resources](/episodes/ep005)                                      | [Watch](https://youtube.com/live/uZOfVM5zcSw)      |
| EP006 — Inside the Design Review: How Would You Build Live Order Tracking?   | December 5, 2026  | [Summary & resources](/episodes/ep006)                                      | [Watch](https://youtube.com/live/e8a-nKB8UcQ)      |
| EP007 — Code Review 2.0: Rethinking Code Review in the AI Era                | December 12, 2026 | [Summary & resources](/episodes/ep007)                                      | [Watch](https://youtube.com/live/VsPRogprlT8)      |
| EP008 — AI Can Write the Code. Can It Understand the Business?               | December 19, 2026 | [Summary & resources](/episodes/ep008)                                      | [Watch](https://youtube.com/live/hIy10Cne7rg)      |
| EP010 — The 2027 Software Engineer: New Rules, New Skills, New Opportunities | January 2, 2027   | [Summary & resources](/episodes/ep010)                                      | [Watch Live](https://youtube.com/live/S9jv0GSSDUo) |
| EP009 — The Code Is Done. Are We Ready to Go Live?                           | December 26, 2026 | [Summary & resources](/episodes/ep009)                                      | [Watch Live](https://youtube.com/live/IRY9T3MclaE) |

Each editorial presentation is available at `/episodes/<slug>/slides`; for example, [EP003 presentation](https://codeshift-podcast.lovable.app/episodes/ep003/slides). Dates and episode content are maintained in the repository.

### EP009: The Agentic SDLC

The 60-minute EP009 discussion is scheduled for **Saturday, December 26, 2026 at 7:00 PM Cairo
time (UTC+2)** with guest Ahmed Abdelkader, **Business Analyst & Delivery Professional | Software
Quality | Relationship Management**. It connects EP001–EP008 to independent testing, project
delivery and production readiness. The supplied YouTube link is the scheduled live destination;
this repository does not claim that a recording or transcript exists.

- [Open the 34-slide presentation](/episodes/ep009/slides)
- [Agentic SDLC reference: requirements to production](/ep009/agentic-sdlc-reference.md)
- [Testing toolbox and role-based learning paths](/ep009/testing-toolbox.md)
- [Agentic SDLC prompt library](/ep009/agentic-sdlc-prompts.md)
- [Host run of show](/ep009/host-guide.md)
- [Seven editable Markdown templates](/ep009/templates/ai-ready-user-story.md)
- [Synthetic .NET transfer demonstration](/ep009/demo/README.md)

EP009's transfer scenario is illustrative and uses no real financial service or data. Its live polls
use the shared episode-poll system; they do not publish survey-quality research results.

### EP005 live challenge: Spot the Bugs

**Apply once:** apply `supabase/migrations/20261128210000_episode_live_polls.sql` to the connected
database. It creates separate state and vote tables, copies any existing EP003 and EP005 live-poll
votes into them, and leaves the old tables and their data intact. No new secret or Lovable setting
is needed. The site uses its existing public Supabase client and security-definer RPCs.

Open the presentation, choose **🔑 Host**, and enter **1026**. Open or pause voting from the slide;
reset returns it to preview without deleting votes. Results refresh every two seconds. Round 2 offers
before/after comparisons and step-by-step answers. **End live** allows everyone to see results and
answers early; otherwise they become available at the scheduled end. Voting remains open until
paused. Percentages use voters as the denominator, so multi-select totals can exceed 100%.
The PIN is a public soft gate against accidental actions, not security against a determined user.
The PDF shows the question in preview; voting and interactive results are on the website.

### How to add polls for a new episode

1. Add `src/content/polls/epNNN.ts` with a default export of `EpisodePollDefinition[]`. Give each
   poll an episode-local ID, question, options, selection mode, explanations and optional answer
   IDs, code, highlighted lines, bonus or `compareWith` pointing to an earlier poll.
2. Set `pollId` on the episode's brief slide to that ID. A later round uses `compareWith` in the
   poll file. The registry discovers episode poll files automatically.
3. Use the slide's host controls to open voting. Set `durationMinutes` on the episode only if its
   live runs longer or shorter than the default 90 minutes. No further migration is required.

## Technology

- **Application:** React 19, TypeScript, TanStack Start and TanStack Router, built with Vite.
- **UI:** Tailwind CSS 4, Radix UI primitives, and project components in `src/components/ui/`.
- **Presentations and PDFs:** A shared TypeScript deck model rendered as SVG in the browser and as PDF on the server using `pdf-lib` and `fontkit`.
- **Episode discovery:** Optional server-side YouTube Data API integration for upcoming broadcasts and completed public recordings.
- **Content and persistence:** Editorial content is stored in TypeScript modules; poll definitions and anonymous votes are stored in Supabase.

## Project structure

```text
src/
  content/
    episodes.ts             Canonical editorial episode list
    ep003.ts                Episode-specific record example
    executive-briefs.ts     Executive-brief presentation copy
    resources.ts            Curated shared resources
    site.ts                 Site identity, social links, and host profiles
  components/              Shared site, episode discovery, and presentation UI
    deck/                  Presentation player, slide rendering, and PDF download
  routes/                  Home, learning, archive, episode, poll and PDF API routes
  lib/
    archive.ts             Episode filtering, sorting, and pagination
    deck-model.ts          Shared presentation model and slide layout
    deck-pdf.server.ts     Server-side PDF generation
    youtube.functions.ts   Server-side YouTube Data API integration
public/fonts/              Bundled presentation fonts
drizzle/                   Database schema scaffold (currently empty)
supabase/                  Supabase project config and poll database migrations
```

`src/content/episodes.ts` is the canonical editorial episode list. Episode-specific records can live in their own module, as EP003 does in `src/content/ep003.ts`. `src/content/executive-briefs.ts` holds additional presentation copy. The episode routes, presentations, and PDF endpoint consume this repository-managed content.

`src/lib/deck-model.ts` defines the shared presentation model; `src/components/deck/` renders it in the browser, and `src/lib/deck-pdf.server.ts` generates PDFs. The PDF endpoint is `src/routes/api/public/pdf.$slug.ts`; the YouTube integration is in `src/lib/youtube.functions.ts`.

## Getting started

**Requirement:** [Bun](https://bun.sh/). The repository includes `bun.lock`.

```sh
bun install --frozen-lockfile
bun run dev
```

The development server URL is printed by Vite. Other project commands:

```sh
bun run lint
bun run test
bun run build
bun run preview
```

`bun run preview` serves the production build locally. YouTube API credentials are optional; the editorial site and episodes do not require them.

## Configuration

| Variable              | Requirement | Purpose                                                                                                                                                                           |
| --------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `YOUTUBE_API_KEY`     | Optional    | Enables server-side upcoming-broadcast lookup and completed-recording discovery. Without it, those dynamic YouTube results are unconfigured; editorial episodes remain available. |
| `YOUTUBE_PLAYLIST_ID` | Optional    | Selects the playlist for completed-recording discovery. If unset, the integration checks the configured channel's uploads and filters titles for “CodeShift.”                     |
| `YOUTUBE_CHANNEL_ID`  | Optional    | Overrides the channel used for completed-recording discovery when no playlist is set. Upcoming-broadcast lookup uses the CodeShift channel ID defined in source.                  |

The earlier `/polls/<slug>` implementation for unmigrated historical polls uses the migrations in
`supabase/migrations/` and the deployment's server-side Supabase connection. Its legacy host
access uses the server-only `HOST_ADMIN_PIN`.
Set it in **Lovable Cloud → Secrets**, never in a `VITE_` variable. Missing configuration shows
**Host PIN is not configured. Set HOST_ADMIN_PIN in Lovable Cloud → Secrets.**
Sign-in creates a Secure, HttpOnly, SameSite=Strict session lasting 12 hours; at most five wrong
attempts per IP are allowed in ten minutes. No voter account is required.
After configuring the PIN, remove obsolete `POLL_ADMIN_TOKEN` and `POLL_RESULTS_PIN` deployment
values and sign in again; old host sessions are invalidated. Voter-cookie signing still accepts
an existing `POLL_VOTE_SECRET` for compatibility, otherwise deriving its key from the server
connection; this is not a host credential.

| Variable                    | Requirement                     | Purpose                                                         |
| --------------------------- | ------------------------------- | --------------------------------------------------------------- |
| `SUPABASE_URL`              | Required for legacy polls       | Existing Supabase project URL                                   |
| `SUPABASE_SERVICE_ROLE_KEY` | Required for legacy polls       | Server-only database access; never expose as a `VITE_` variable |
| `HOST_ADMIN_PIN`            | Required for legacy host access | Server-only PIN of at least four digits, no default             |

The permanent QR in `public/poll-qr.svg` still targets `/poll`, which lists open episode polls.
New episode slides generate their own QR for `/vote/<episode>/<poll>`.

## Adding episode content

1. Define an `Episode` record with its number, route slug, title, scheduled date, YouTube video ID and URL, description, summary, topics, audience, takeaways, and action items. The shape is defined in `src/content/types.ts`.
2. Add presentation content to the record. The current content model supports an executive brief or the legacy declarative slide format; shared templates use the episode's editorial content.
3. Add reusable curated resources to `src/content/resources.ts` and reference them from the episode. Episode-specific brief resource groups can also provide presentation references.
4. Add the record to `EPISODES` in `src/content/episodes.ts`, directly or by importing an episode module such as `src/content/ep003.ts`. The archive and episode routes are generated from this list.
5. Visit `/episodes/<slug>` and `/episodes/<slug>/slides`. The PDF download uses the same canonical deck model at `/api/public/pdf/<slug>`; `theme=light` or `theme=dark` selects the palette and cache variant. No separate PDF layout or browser-print step is needed.

YouTube-discovered recordings can appear in the archive without an editorial record. Add an editorial record only when the episode page, summary, and presentation content are ready.

## Deployment

The website is published at [codeshift-podcast.lovable.app](https://codeshift-podcast.lovable.app) and the project is connected to Lovable. The Vite configuration uses the Lovable TanStack Start configuration; its Nitro build integration defaults to the Cloudflare target. Build with `bun run build`. This repository does not include a separate CI deployment workflow or provider-specific deployment guide, so production publishing is managed through the connected Lovable project.

## Hosts & community

- **Hany Saad:** [LinkedIn](https://www.linkedin.com/in/hanysaad)
- **Ahmed Mamdoh:** [LinkedIn](https://www.linkedin.com/in/ahmed-mamdoh-8563495a)
- **CodeShift:** [Website](https://codeshift-podcast.lovable.app) · [YouTube](https://www.youtube.com/@CodeShiftPodcast) · [Facebook](https://www.facebook.com/CodeShiftPodcast)

## License

No license file is currently included, so the repository does not declare a reuse license.
