import { Link, useNavigate } from "@tanstack/react-router";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  Maximize2,
  Minimize2,
  Play,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Episode } from "@/content/types";
import { formatDate, pad } from "@/content/episodes";
import { boundedSlide, slideIndex } from "@/lib/deck-model";
import { buildDeck, SlideFrame } from "./deck-slides";
import { DownloadPdfButton } from "./download-pdf";
import { LivePollResults } from "./live-poll-results";
import { SpotTheBugsResults } from "./spot-the-bugs-results";
import { SpotTheBugsReadingAnswers, SpotTheBugsReadingCode } from "./spot-the-bugs-reading";
import { EpisodeLivePollPanel } from "@/components/episode-live-poll-panel";
import { getEpisodePoll } from "@/content/polls";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/site";

const READING_VIEW_QUERY = "(max-width: 900px) and (orientation: portrait), (max-height: 500px)";

function subscribeToReadingView(onChange: () => void) {
  if (typeof window.matchMedia !== "function") return () => {};
  const media = window.matchMedia(READING_VIEW_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function isReadingViewport() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(READING_VIEW_QUERY).matches
  );
}

export function Scaled({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`deck-scaled relative aspect-video w-full overflow-hidden ${className}`}>
      {children}
    </div>
  );
}

export function DeckPlayer({ ep, slideId }: { ep: Episode; slideId?: string | undefined }) {
  const slides = useMemo(() => buildDeck(ep), [ep]);
  const total = slides.length;
  const index = slideIndex(slides, slideId);
  const slide = slides[index];
  const navigate = useNavigate();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const contentsButton = useRef<HTMLButtonElement>(null);
  const contentsSearch = useRef<HTMLInputElement>(null);
  const fullscreenButton = useRef<HTMLButtonElement>(null);
  const fullscreenTheme = useRef<HTMLSpanElement>(null);
  const hadContentsOpen = useRef(false);
  const readingViewport = useSyncExternalStore(
    subscribeToReadingView,
    isReadingViewport,
    () => false,
  );
  const [contents, setContents] = useState(false);
  const [readingOverride, setReadingOverride] = useState<boolean | null>(null);
  const [query, setQuery] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [nativePending, setNativePending] = useState(false);
  const reading = readingOverride ?? readingViewport;
  const interactive = useMemo(() => slides.some((s) => s.nodes.some((n) => n.step)), [slides]);
  const [live, setLive] = useState(false);
  const [zoom, setZoom] = useState<{ src: string; label: string } | null>(null);
  const [liveStorageNotice, setLiveStorageNotice] = useState("");
  const [position, setPosition] = useState({ index, step: 0 });
  const sessionKey = `codeshift:live:${ep.id}`;
  useEffect(() => {
    if (!interactive) return;
    try {
      setLive(sessionStorage.getItem(sessionKey) === "1");
    } catch {
      setLiveStorageNotice("Live mode preference will last only until reload.");
    }
  }, [interactive, sessionKey]);
  const toggleLive = () => {
    setPosition({ index, step: 0 });
    setLive(!live);
    try {
      sessionStorage.setItem(sessionKey, live ? "0" : "1");
    } catch {
      setLiveStorageNotice("Live mode preference will last only until reload.");
    }
  };
  const presenting = interactive && live && !reading;
  const last = presenting && slide ? Math.max(0, ...slide.nodes.map((n) => n.step ?? 0)) : 0;
  const step = position.index === index ? Math.min(position.step, last) : 0;
  const restoreFullscreenThemeFocus = useCallback(() => {
    if (fullscreenTheme.current?.contains(document.activeElement))
      fullscreenButton.current?.focus();
  }, []);
  const go = useCallback(
    (n: number, revealLast = false) => {
      const next = slides[boundedSlide(n, total)];
      if (!next || next.id === slides[index]?.id) return;
      setPosition({
        index: n,
        step: revealLast ? Math.max(0, ...next.nodes.map((node) => node.step ?? 0)) : 0,
      });
      void navigate({
        to: "/episodes/$slug/slides",
        params: { slug: ep.slug },
        search: { slide: next.id },
        resetScroll: false,
      });
    },
    [slides, total, index, navigate, ep.slug],
  );
  const advance = useCallback(
    (direction: 1 | -1) => {
      const next = step + direction;
      if (next >= 0 && next <= last) setPosition({ index, step: next });
      else go(index + direction, presenting && direction === -1);
    },
    [go, index, step, last, presenting],
  );
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target;
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "Escape") {
        if (zoom) {
          setZoom(null);
          return;
        }
        if (contents) setContents(false);
        else {
          restoreFullscreenThemeFocus();
          setFallback(false);
        }
        return;
      }
      if (
        target instanceof Element &&
        target.closest(
          'input,textarea,select,button,a,[role="button"],[contenteditable]:not([contenteditable="false"])',
        )
      )
        return;
      if (contents) return;
      if (["ArrowRight", " ", "PageDown"].includes(e.key)) {
        e.preventDefault();
        advance(1);
      }
      if (["ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        advance(-1);
      }
      if (e.key === "Home") {
        e.preventDefault();
        go(0);
      }
      if (e.key === "End") {
        e.preventDefault();
        go(total - 1);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [go, advance, total, contents, zoom, restoreFullscreenThemeFocus]);
  useEffect(() => {
    const changed = () => {
      const active = document.fullscreenElement === root.current;
      if (!active) restoreFullscreenThemeFocus();
      setFullscreen(active);
      setNativePending(false);
      if (!active) setFallback(false);
    };
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, [restoreFullscreenThemeFocus]);
  useEffect(() => {
    if (slide)
      document.title = `${index + 1}/${total} — ${slide.title} · CodeShift EP${pad(ep.number)}`;
  }, [slide, index, total, ep.number]);
  useEffect(() => {
    if (!presenting || typeof BroadcastChannel === "undefined" || !slide) return;
    const channelName = `codeshift-presentation:${ep.id}`;
    const channel = new BroadcastChannel(channelName);
    const publish = () => channel.postMessage({ slide: slide.id, step, last });
    publish();
    channel.addEventListener("message", (event) => {
      if (event.data === "sync") publish();
      if (event.data === "next") advance(1);
      if (event.data === "previous") advance(-1);
    });
    return () => channel.close();
  }, [ep.id, presenting, advance, slide, step, last]);
  useEffect(() => {
    if (stage.current) stage.current.scrollTop = 0;
    setZoom(null);
  }, [slide?.id]);
  useEffect(() => {
    if (contents) {
      hadContentsOpen.current = true;
      contentsSearch.current?.focus();
    } else if (hadContentsOpen.current) {
      hadContentsOpen.current = false;
      contentsButton.current?.focus();
    }
  }, [contents]);
  useEffect(() => {
    if (!fallback) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, [fallback]);
  const toggleFullscreen = async () => {
    setContents(false);
    if (fallback) {
      setFallback(false);
      return;
    }
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    try {
      if (!root.current?.requestFullscreen) {
        setFallback(true);
        return;
      }
      setNativePending(true);
      await root.current.requestFullscreen();
    } catch (error) {
      console.warn("Native fullscreen unavailable; using immersive presentation mode", error);
      setFallback(true);
      setNativePending(false);
    }
  };
  const immersive = fullscreen || fallback || nativePending;
  if (!slide) return null;
  const livePoll = ep.livePolls?.[slide.id];
  const definition = slide.pollId ? getEpisodePoll(ep.id, slide.pollId) : undefined;
  const visiblePollText = slide.nodes.flatMap((node) =>
    node.kind === "text" && node.x + node.width <= 1920 * 0.655
      ? [node.lines.join(" ").trim().toLowerCase()]
      : [],
  );
  const optionsDrawnOnSlide = Boolean(
    definition?.options.length &&
    definition.options.every((option) =>
      visiblePollText.some(
        (text) =>
          text.includes(option.label.toLowerCase()) ||
          (/^[a-z]$/.test(option.id) &&
            (text.startsWith(`${option.id} —`) || text.startsWith(`${option.id}.`))),
      ),
    ),
  );
  const resourceIndex = slides.findIndex((s) => s.part === "resources");
  const pollEntryDetails = slide.pollId ? slide.entries.filter((entry) => entry.body.trim()) : [];
  const select = (n: number) => {
    go(n);
    setContents(false);
  };
  const matchesSearch = (s: (typeof slides)[number]) =>
    [s.title, s.section, ...s.entries.flatMap((e) => [e.title, e.body, e.meta ?? ""])]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase());
  return (
    <div
      ref={root}
      data-reading={reading}
      className={`presentation-shell ${immersive ? "presentation-immersive" : ""}`}
    >
      <div className="presentation-toolbar flex items-center gap-2 border-b px-3 md:px-5">
        <Button asChild variant="ghost" size="sm">
          <Link to="/episodes/$slug" params={{ slug: ep.slug }} title="Back to Episode">
            <ArrowLeft />
            <span className="hidden md:inline">Back to Episode</span>
            <span className="sr-only md:hidden">Back to Episode</span>
          </Link>
        </Button>
        <Button
          ref={contentsButton}
          variant="ghost"
          size="sm"
          onClick={() => setContents(!contents)}
          aria-expanded={contents}
          aria-controls="presentation-contents"
          aria-label="Contents"
        >
          <List /> <span className="hidden md:inline">Contents</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setReadingOverride(!reading)}
          aria-controls="presentation-stage"
          aria-label={reading ? "Slide view" : "Reading view"}
          title={reading ? "Slide view" : "Reading view"}
        >
          <BookOpen />
          <span className="hidden md:inline">{reading ? "Slide view" : "Reading view"}</span>
        </Button>
        {interactive && !reading && (
          <Button
            size="sm"
            variant={live ? "secondary" : "ghost"}
            aria-pressed={live}
            aria-label="Live mode"
            onClick={(event) => {
              toggleLive();
              // After a mouse click, hand the arrow keys back to the slides.
              if (event.detail > 0) event.currentTarget.blur();
            }}
          >
            Live{live && last > 0 ? ` ${step + 1}/${last + 1}` : ""}
          </Button>
        )}
        {ep.id === "ep010" && !reading && (
          <Button asChild variant="ghost" size="sm">
            <Link
              to="/episodes/$slug/slides"
              params={{ slug: ep.slug }}
              search={{ slide: slide.id, presenter: true }}
              target="_blank"
              rel="noopener noreferrer"
              title="Open presenter view in a new tab"
            >
              Presenter
            </Link>
          </Button>
        )}
        {liveStorageNotice && <span role="status">{liveStorageNotice}</span>}
        {resourceIndex >= 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => select(resourceIndex)}
            aria-label="Jump to resources"
            title="Jump to resources"
            className="hidden md:inline-flex"
          >
            <BookOpen />
            <span className="hidden lg:inline">Resources</span>
          </Button>
        )}
        <span
          className="presentation-current-title hidden min-w-0 max-w-[18rem] truncate text-sm font-medium xl:inline"
          title={slide.title}
        >
          {slide.title}
        </span>
        <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex">
          <a
            href={ep.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Watch full episode"
            title="Watch full episode"
          >
            <Play />
            <span className="hidden lg:inline">Watch</span>
          </a>
        </Button>
        <span
          className={`presentation-count ml-auto whitespace-nowrap font-mono text-xs sm:text-sm ${immersive ? "hidden sm:inline" : ""}`}
          aria-hidden="true"
        >
          <span className="hidden md:inline">Slide </span>
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        <Button
          ref={fullscreenButton}
          variant="ghost"
          size="icon"
          onClick={toggleFullscreen}
          aria-label={immersive ? "Exit fullscreen" : "Fullscreen"}
          title={immersive ? "Exit fullscreen" : "Fullscreen"}
        >
          {immersive ? <Minimize2 /> : <Maximize2 />}
        </Button>
        {immersive && (
          <span ref={fullscreenTheme}>
            <ThemeToggle />
          </span>
        )}
        <DownloadPdfButton ep={ep} />
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Slide {index + 1} of {total}: {slide.title}
      </p>
      <main
        id="presentation-stage"
        ref={stage}
        className="presentation-stage relative flex min-h-0 flex-1 items-center justify-center"
        onTouchStart={(e) => {
          if (e.target instanceof Element && e.target.closest("a,button,input,select,textarea")) {
            touch.current = null;
            return;
          }
          const t = e.touches[0];
          touch.current = t ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchEnd={(e) => {
          const start = touch.current;
          touch.current = null;
          const end = e.changedTouches[0];
          if (!start || !end) return;
          const dx = end.clientX - start.x,
            dy = end.clientY - start.y;
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) advance(dx < 0 ? 1 : -1);
        }}
      >
        <div
          className="presentation-canvas"
          onClick={(event) => {
            if (!interactive) return;
            const anchor = event.target instanceof Element && event.target.closest("a");
            if (!anchor || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            const href = anchor.getAttribute("href");
            if (!href) return;
            // After a mouse click, hand the arrow keys back to the slides.
            if (event.detail > 0) anchor.blur();
            const url = new URL(href, window.location.href);
            if (/^\/ep010\/[^/]+\.(webp|jpg|png)$/.test(url.pathname)) {
              event.preventDefault();
              setZoom({ src: url.pathname, label: anchor.getAttribute("aria-label") ?? "Picture" });
              return;
            }
            if (url.pathname !== `/episodes/${ep.slug}/slides`) return;
            const destination = slides.findIndex((s) => s.id === url.searchParams.get("slide"));
            if (destination < 0) return;
            event.preventDefault();
            go(destination);
          }}
        >
          <Scaled>
            <SlideFrame
              // Decks with builds restart their arrivals on every slide.
              key={interactive ? slide.id : "slide"}
              animate={interactive}
              ep={ep}
              slide={slide}
              index={index}
              total={total}
              step={presenting ? step : Infinity}
            />
            {!reading && slide.pollId ? (
              <EpisodeLivePollPanel
                key={slide.id}
                episodeId={ep.id}
                pollId={slide.pollId}
                overlay
                optionsDrawnOnSlide={optionsDrawnOnSlide}
                fallbackOptions={slide.entries.map((entry) => entry.title)}
              />
            ) : (
              !reading &&
              livePoll &&
              (livePoll.challenge === "spot-the-bugs" ? (
                <SpotTheBugsResults key={slide.id} {...livePoll} />
              ) : (
                <LivePollResults key={slide.id} {...livePoll} />
              ))
            )}
          </Scaled>
        </div>
        <article
          className={reading ? "presentation-reading w-full self-start px-5 py-7" : "sr-only"}
          aria-label="Slide reading view"
          aria-hidden={presenting}
        >
          <p className="eyebrow">
            {slide.part === "resources" ? "Resources & references" : slide.section}
          </p>
          <h1 className="mt-3 text-2xl font-semibold leading-tight">{slide.title}</h1>
          {slide.image && (
            <img
              src={slide.image}
              alt={slide.layout === "cover" ? "Episode cover" : `${slide.title} diagram`}
              className="mt-5 w-full rounded-md"
            />
          )}
          {slide.subtitle && (
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{slide.subtitle}</p>
          )}
          {livePoll?.challenge === "spot-the-bugs" && !slide.pollId && <SpotTheBugsReadingCode />}
          {slide.objective && (
            <div className="mt-5 border-l-2 border-teal pl-4">
              <h2 className="text-lg font-semibold">Learning objective</h2>
              <p className="mt-2 leading-relaxed">{slide.objective}</p>
              <h2 className="mt-5 text-lg font-semibold">What to learn</h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">{slide.topics}</p>
            </div>
          )}
          {!slide.pollId && (
            <div className="mt-6 divide-y">
              {slide.entries.map((e, n) => (
                <div key={n} className="py-5 first:pt-0">
                  {e.url ? (
                    <a
                      href={e.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={reading ? undefined : -1}
                      className="block min-h-11 text-lg font-semibold text-teal"
                    >
                      {e.title} ↗
                    </a>
                  ) : (
                    e.title && <h2 className="text-lg font-semibold">{e.title}</h2>
                  )}
                  <p className="mt-2 whitespace-pre-line leading-relaxed text-muted-foreground">
                    {e.body}
                  </p>
                  {e.meta && <p className="mt-3 font-mono text-xs text-teal">{e.meta}</p>}
                </div>
              ))}
            </div>
          )}
          {pollEntryDetails.length > 0 && (
            <div className="mt-6 divide-y">
              {pollEntryDetails.map((entry, n) => (
                <div key={n} className="py-4">
                  <h2 className="font-semibold">{entry.title}</h2>
                  <p className="mt-2 whitespace-pre-line text-muted-foreground">{entry.body}</p>
                </div>
              ))}
            </div>
          )}
          {!reading && definition && (
            <section>
              <h2>{definition.question}</h2>
              {definition.code && (
                <pre>
                  <code>{definition.code.join("\n")}</code>
                </pre>
              )}
              {optionsDrawnOnSlide && pollEntryDetails.length < definition.options.length && (
                <ul>
                  {definition.options.map((option) => (
                    <li key={option.id}>{option.label}</li>
                  ))}
                </ul>
              )}
            </section>
          )}
          {reading && slide.pollId ? (
            <EpisodeLivePollPanel
              key={slide.id}
              episodeId={ep.id}
              pollId={slide.pollId}
              showCode
              fallbackCode={definition?.code}
              fallbackQuestion={definition?.question}
              fallbackOptions={slide.entries.map((entry) => entry.title)}
            />
          ) : (
            reading &&
            livePoll && (
              <div className="mt-5 flex flex-col gap-3">
                <a href="https://codeshift-podcast.lovable.app/poll" className="text-teal">
                  Vote at codeshift-podcast.lovable.app/poll ↗
                </a>
                <a
                  href={`https://codeshift-podcast.lovable.app/polls/${livePoll.slug}/results?host=true`}
                  className="text-teal"
                >
                  Host results ↗
                </a>
              </div>
            )
          )}
          {livePoll?.challenge === "spot-the-bugs" && !slide.pollId && livePoll.compareWith && (
            <SpotTheBugsReadingAnswers />
          )}
          {slide.takeaway && (
            <p className="mt-6 border-l-2 border-teal pl-4 font-semibold text-teal">
              {slide.takeaway}
            </p>
          )}
          {slide.layout === "cover" && (
            <>
              <p className="mt-5 text-sm text-muted-foreground">
                {formatDate(ep.scheduledDate)} · Hany Saad &amp; Ahmed Mamdoh
              </p>
              <Button asChild className="mt-5">
                <a
                  href={ep.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={reading ? undefined : -1}
                >
                  Watch Episode ↗
                </a>
              </Button>
            </>
          )}
        </article>
        {zoom && (
          <div
            role="dialog"
            aria-label={zoom.label}
            className="absolute inset-0 z-20 flex flex-col bg-background"
          >
            <div className="flex justify-end gap-2 p-2">
              <Button asChild size="sm" variant="outline">
                <a href={zoom.src} download>
                  Download original
                </a>
              </Button>
              <Button size="sm" autoFocus onClick={() => setZoom(null)}>
                Close
              </Button>
            </div>
            <img
              src={zoom.src}
              alt={zoom.label}
              className="min-h-0 w-full flex-1 cursor-zoom-out object-contain"
              onClick={() => setZoom(null)}
            />
          </div>
        )}
      </main>
      <Dialog.Root open={contents} onOpenChange={setContents}>
        <Dialog.Portal container={root.current}>
          <Dialog.Overlay className="absolute inset-0 z-20 bg-black/50" />
          <Dialog.Content
            id="presentation-contents"
            aria-describedby={undefined}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              contentsSearch.current?.focus();
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              contentsButton.current?.focus();
            }}
            className="presentation-contents absolute inset-y-0 left-0 z-30 w-full max-w-md overflow-y-auto border-r bg-popover p-4 shadow-glow"
          >
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-lg font-semibold">Presentation contents</Dialog.Title>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setContents(false)}
                aria-label="Close contents"
              >
                <X />
              </Button>
            </div>
            <div className="mt-3 flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => select(0)}>
                Executive Summary
              </Button>
              {resourceIndex >= 0 && (
                <Button variant="secondary" size="sm" onClick={() => select(resourceIndex)}>
                  <BookOpen /> Resources
                </Button>
              )}
            </div>
            <a
              href={ep.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-primary underline"
            >
              <Play className="h-4 w-4" /> Watch episode
            </a>
            <input
              ref={contentsSearch}
              aria-label="Search slide titles"
              placeholder="Search contents…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="mt-4 h-10 w-full rounded-md border bg-background px-3 text-sm"
            />
            {!slides.some(matchesSearch) && (
              <p className="mt-4 text-sm text-muted-foreground" role="status">
                No slides match your search.
              </p>
            )}
            {(["summary", "resources"] as const).map((part) => (
              <section key={part} className="mt-5">
                <h3 className="border-b pb-2 font-mono text-xs uppercase text-teal">
                  {part === "summary" ? "Executive Summary" : "Resources & References"}
                </h3>
                <ol className="mt-2 space-y-1">
                  {slides.map((s, n) =>
                    s.part === part && matchesSearch(s) ? (
                      <li key={s.id}>
                        <Button
                          variant={n === index ? "secondary" : "ghost"}
                          onClick={() => select(n)}
                          aria-current={n === index ? "page" : undefined}
                          className="h-auto w-full justify-start gap-3 whitespace-normal py-3 text-left"
                        >
                          <span className="hidden w-20 shrink-0 sm:block" aria-hidden="true">
                            <Scaled>
                              <SlideFrame ep={ep} slide={s} index={n} total={total} />
                            </Scaled>
                          </span>
                          <span className="font-mono text-xs text-teal">
                            {String(n + 1).padStart(2, "0")}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs text-muted-foreground">
                              {s.packageId ?? s.section}
                            </span>
                            <span>{s.title}</span>
                          </span>
                        </Button>
                      </li>
                    ) : null,
                  )}
                </ol>
              </section>
            ))}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <nav
        aria-label="Slide navigation"
        className="presentation-navigation flex shrink-0 items-center justify-center gap-4 border-t px-4 py-2"
      >
        <div
          className="presentation-progress"
          role="progressbar"
          aria-label="Presentation progress"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={index + 1}
          aria-valuetext={`Slide ${index + 1} of ${total}: ${slide.title}`}
        >
          <span style={{ width: `${((index + 1) / total) * 100}%` }} />
        </div>
        <Button
          variant="outline"
          className="h-11 w-11"
          onClick={() => advance(-1)}
          disabled={index === 0 && step === 0}
          aria-label="Previous slide"
          aria-keyshortcuts="ArrowLeft PageUp"
          title="Previous slide (←)"
        >
          <ChevronLeft />
        </Button>
        <input
          type="range"
          min={1}
          max={total}
          value={index + 1}
          onChange={(e) => go(Number(e.target.value) - 1)}
          aria-label={`Slide navigator: ${slide.title}`}
          aria-valuetext={`Slide ${index + 1} of ${total}: ${slide.title}`}
          className="w-48 accent-primary sm:w-80"
        />
        <Button
          variant="outline"
          className="h-11 w-11"
          onClick={() => advance(1)}
          disabled={index === total - 1 && step === last}
          aria-label="Next slide"
          aria-keyshortcuts="ArrowRight PageDown Space"
          title="Next slide (→)"
        >
          <ChevronRight />
        </Button>
      </nav>
    </div>
  );
}

/** Preserved diagnostic export URL; PDFs are generated directly from the model, not this view. */
export function ExportDeck({ ep }: { ep: Episode }) {
  const slides = buildDeck(ep);
  return (
    <div className="deck-export">
      {slides.map((s, i) => (
        <SlideFrame key={s.id} ep={ep} slide={s} index={i} total={slides.length} />
      ))}
    </div>
  );
}
