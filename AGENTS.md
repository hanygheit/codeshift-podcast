<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Content is repository-managed in src/content (episodes.ts, resources.ts, site.ts); routes render from it — add episodes by adding records, never by editing route components. Why: single source of truth for pages, slides and PDF.
- Episode-specific modules may export records consumed by episodes.ts; optional presentationLabel customizes the detail CTA without changing other episodes. Why: keep new content isolated while reusing every existing delivery path.
- Optional presentationCover and resourceSlideTitles supply episode-specific copy in existing templates; defaults stay unchanged. Why: support live-session content without duplicating navigation, layouts or PDF rendering.
- Institutional support artwork uses the shared SupportBadge in the footer only — never in the navbar, hero, or a standalone section — always smaller than the navbar logo and separate from Logo. Why: preserve supplied artwork and keep CodeShift the primary identity.

- Episode presentations use the pure buildDeck() declarative primitive model in src/lib/deck-model.ts; SVG SlideFrame and the local pdf-lib backend consume the same 1920×1080 geometry, font metrics, palette, assets and link nodes. Why: vector fidelity without HTML conversion.
- Live poll slides use the shared renderer and permanent QR; the browser-only results layer polls while visible. Why: preserve SVG/PDF parity while showing live votes.
- New episode polls are definitions in src/content/polls/epNNN.ts attached to a brief page by pollId; DeckPlayer overlays EpisodeLivePollPanel (per-poll /vote/<episode>/<poll> QR, host controls) on the right third of the slide while the PDF shows the slide alone; state and votes live in episode_poll_state/episode_poll_votes keyed epNNN:pollId, so a new poll needs no migration. Why: run polls from the slide without per-episode database work.
- Diagram slides use the `canvas` layout: an episode module (pattern: src/content/ep004-presentation.ts) draws with the Draw kit in src/lib/deck-draw.ts, which emits `path`, text, image and link primitives rendered identically by SlideFrame and pdf-lib; path data uses only absolute M/L/C/Z. Supplied artwork lives in public/<episode>/ with the same JPEG keyed by its URL in deck-pdf-images.json. Why: native vector diagrams and artwork without a second renderer.
- Executive copy is repository-managed in src/content/executive-briefs.ts; buildDeck combines it with canonical episode package/resources into shared editorial templates, retaining legacy slide aliases. Why: concise briefs without resource loss, duplicated layouts or broken slide links.
- PDFs are generated directly by pdf-lib and fontkit inside /api/public/pdf/$slug using bundled fonts and original artwork, with link annotations and versioned caching; never use browser printing, browser automation or external conversion services. Bump DECK_DESIGN_VERSION when design or fonts change. Why: selectable, slide-accurate backend downloads without paid infrastructure.
- PDF artwork uses repository-generated high-quality JPEG derivatives of the original artwork, embedded directly without runtime PNG decoding; regenerate derivatives when originals change. Why: keep request-time CPU and memory within hosted limits without changing slide geometry or original website assets.
- Episode pages are discovery-only; full resources and editorial education live in the presentation, with adaptive semantic reading on portrait phones. Why: short episode pages and readable resource access.
- Presentation navigation is URL-driven with history entries, bounded indices and input-aware keyboard/touch handlers. Why: direct links and natural browser Back preserve slide position.
- Episode live reveals use optional primitive step indices in the browser only. Why: preserve unfiltered SVG/PDF output and offline self-study.
- Host notes are private Markdown files that the host loads into the presenter window (src/lib/host-notes.ts); never commit or bundle them. Why: this repository and every client bundle are public.
- Vector slides scale natively through their fixed SVG viewBox and aspect-ratio wrapper rather than JavaScript measurement. Why: avoid blank initial slides and resize races while sharing exact PDF coordinates.
- Home and /episodes share EpisodeExplorer + filterEpisodes (URL search params, 10/page, default episode number desc). Why: one discovery logic.
- Upcoming Episode is fetched server-side (getUpcomingLive) from the YouTube Data API via the channel uploads playlist + videos.list (low quota), cached 20 min; needs YOUTUBE_API_KEY. The default channel must resolve to the website's CodeShiftPodcast channel, not a host's personal channel. Never hardcode upcoming episodes. Why: automatic schedule sync from the correct podcast channel.
- Episode library (EpisodeExplorer) merges editorial EPISODES with getYoutubeRecordings (completed public videos ≥10 min, YOUTUBE_PLAYLIST_ID if set else uploads filtered to 'CodeShift' titles, cached 45 min), matched by youtubeVideoId; YouTube-only items get Watch only, no page. Why: auto-discovery without fabricating editorial content.
- Episode pages may embed an always-open poll registered in EPISODE_POLLS (src/content/episode-polls.ts), rendered by EpisodePoll and served by /api/polls (?episodePoll=, operation episode-vote); votes live in the private Storage bucket episode-poll-votes via the deployment’s own Supabase service connection (episode-poll-store.server.ts): one vote per HttpOnly cookie, per-network caps, keyed hashes only, community results are never sent to visitors — hosts open them from the card with the results PIN (POLL_RESULTS_PIN, default in api/polls.ts); after answering, visitors see their choice, the named best answer and an insight for every option; without that connection the card falls back to an insight-only mode. Why: real, abuse-resistant results with no tables, migrations or extra secrets.
