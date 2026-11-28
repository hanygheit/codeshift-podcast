import { useCallback, useEffect, useState } from "react";
import type { PollResponse } from "@/components/poll-view";
import {
  BUG_BONUS,
  BUG_CODE_GEOMETRY,
  BUG_OPTIONS,
  BUG_REVEALS,
} from "@/content/ep005-bug-challenge";
import { useLivePollFrame } from "./use-live-poll-frame";

type PresenterView = "results" | "compare" | "reveal";
type WindowAction = "open-window" | "close-window" | "extend-window" | "reset-window";

function Countdown({ seconds, duration }: { seconds: number; duration: number }) {
  const urgent = seconds > 0 && seconds <= 60;
  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <div
      className={`flex h-full flex-1 items-center gap-[3%] ${urgent ? "animate-pulse text-[var(--deck-amber)]" : "text-[var(--deck-teal)]"}`}
    >
      <svg
        viewBox="0 0 100 100"
        className="h-full shrink-0"
        role="timer"
        aria-label={`Voting time remaining: ${time}`}
      >
        <circle cx={50} cy={50} r={42} fill="none" stroke="var(--deck-border)" strokeWidth={6} />
        <circle
          cx={50}
          cy={50}
          r={42}
          fill="none"
          stroke="currentColor"
          strokeWidth={6}
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={100 * (1 - Math.min(1, seconds / duration))}
          transform="rotate(-90 50 50)"
          className="transition-[stroke-dashoffset] duration-500"
        />
        <text
          x={50}
          y={53}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="currentColor"
          fontSize={20}
          fontFamily="monospace"
        >
          {time}
        </text>
      </svg>
      <strong className="text-[0.9em]">
        {urgent ? "⏳ Last minute to vote!" : "Scan. Vote. Watch the bars move."}
      </strong>
    </div>
  );
}

export function SpotTheBugsResults({ slug, compareWith }: { slug: string; compareWith?: string }) {
  const { frame, reconnecting, refresh, applySnapshot } = useLivePollFrame(slug, compareWith);
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [view, setView] = useState<PresenterView>("results");
  const [revealed, setRevealed] = useState(0);
  const host = frame?.current.hostAuthorized === true && !reconnecting;
  const poll = frame?.current.poll;
  const deadline = poll?.closesAt ? Date.parse(poll.closesAt) : NaN;
  const serverTime = frame?.current.serverNow ? Date.parse(frame.current.serverNow) : NaN;
  const clock =
    frame && Number.isFinite(serverTime) ? serverTime + Math.max(0, now - frame.receivedAt) : now;
  const seconds = Number.isFinite(deadline) ? Math.max(0, Math.ceil((deadline - clock) / 1000)) : 0;
  const status =
    poll?.status === "live" && Number.isFinite(deadline) && seconds === 0 ? "closed" : poll?.status;
  const live = status === "live" && Number.isFinite(deadline) && seconds > 0;
  const closed = status === "closed";
  const displayedView = host && closed && compareWith ? view : "results";
  const results =
    (live || closed) && (host || poll?.resultsRevealed) ? frame?.current.results : undefined;
  const correct = poll?.correctOptionIds ?? [];
  const currentPercent = (id: string, before = false) =>
    (before ? frame?.opening : frame?.current)?.results?.find((item) => item.optionId === id)
      ?.percent ?? 0;
  const biggestMover = BUG_OPTIONS.reduce(
    (best, option) =>
      Math.abs(currentPercent(option.id) - currentPercent(option.id, true)) >
      Math.abs(currentPercent(best.id) - currentPercent(best.id, true))
        ? option
        : best,
    BUG_OPTIONS[0]!,
  );

  useEffect(() => {
    setNow(Date.now());
    if (!poll?.closesAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [poll?.closesAt]);
  useEffect(() => {
    if (!closed) {
      setView("results");
      setRevealed(0);
    }
  }, [closed]);

  const mutate = useCallback(
    async (action: WindowAction) => {
      if (!host || busy) return;
      if (
        action === "reset-window" &&
        !window.confirm(
          "Reset the window to draft for rehearsal? Existing votes are kept. Duplicate the poll for a fresh vote.",
        )
      )
        return;
      setBusy(true);
      setError("");
      try {
        const response = await fetch("/api/polls", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ operation: action, slug }),
        });
        const data = (await response.json()) as PollResponse;
        if (!response.ok) throw new Error(data.error ?? "The voting window could not be updated.");
        if (!data.poll) throw new Error("The server did not return the updated voting window.");
        applySnapshot(data);
        refresh();
      } catch (reason) {
        setError(
          reason instanceof Error ? reason.message : "The voting window could not be updated.",
        );
        refresh();
      } finally {
        setBusy(false);
      }
    },
    [host, busy, slug, refresh, applySnapshot],
  );

  const chooseView = useCallback(
    async (next: PresenterView) => {
      if (!host || !closed || !compareWith || busy) return;
      if (next !== "reveal" || poll?.resultsRevealed) {
        setView(next);
        return;
      }
      setBusy(true);
      setError("");
      try {
        const response = await fetch("/api/polls", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ operation: "reveal", slug }),
        });
        const data = (await response.json()) as { error?: string };
        if (!response.ok) throw new Error(data.error ?? "Answers could not be revealed.");
        setView("reveal");
        refresh();
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Answers could not be revealed.");
      } finally {
        setBusy(false);
      }
    },
    [host, closed, compareWith, busy, poll?.resultsRevealed, slug, refresh],
  );

  useEffect(() => {
    if (!host) return;
    const handler = (event: KeyboardEvent) => {
      if (
        event.repeat ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        (event.target instanceof Element &&
          event.target.closest(
            'input,textarea,select,[contenteditable]:not([contenteditable="false"])',
          ))
      )
        return;
      const key = event.key.toLowerCase();
      let action: (() => void) | undefined;
      if (key === "o" && status === "draft") action = () => void mutate("open-window");
      else if (key === "c" && live) action = () => void mutate("close-window");
      else if (key === "+" && live) action = () => void mutate("extend-window");
      else if (closed && compareWith && ["1", "2", "3"].includes(key))
        action = () =>
          void chooseView(
            ({ "1": "results", "2": "compare", "3": "reveal" } as const)[key as "1" | "2" | "3"],
          );
      else if (
        displayedView === "reveal" &&
        revealed < 7 &&
        ["ArrowRight", "PageDown", " "].includes(event.key)
      ) {
        if (
          event.key === " " &&
          event.target instanceof Element &&
          event.target.closest("button,a")
        )
          return;
        action = () => setRevealed((value) => Math.min(7, value + 1));
      }
      if (action) {
        event.preventDefault();
        event.stopImmediatePropagation();
        action();
      }
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [host, status, live, closed, compareWith, displayedView, revealed, mutate, chooseView]);

  const buttonStyle =
    "pointer-events-auto rounded border border-[var(--deck-border)] bg-[var(--deck-panel)] px-[1%] py-[0.5%] text-[0.9em] hover:text-[var(--deck-teal)] disabled:opacity-50";
  const active = BUG_OPTIONS[Math.min(revealed, 6) - 1];
  const lines = revealed > 6 ? [6, 8, 16] : active ? (BUG_REVEALS[active.id]?.lines ?? []) : [];
  const bar = (value: number, before = false) => (
    <div className="h-[0.3em] bg-[var(--deck-border)]">
      <div
        className={`h-full transition-[width] duration-500 ${before ? "bg-[var(--deck-muted)]" : "bg-[var(--deck-teal)]"}`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
  return (
    <div
      className="pointer-events-none absolute inset-0 text-[var(--deck-foreground)]"
      style={{ fontSize: "clamp(7px, 0.9cqw, 18px)" }}
    >
      {host && (
        <div
          className="absolute flex w-[30.4167%] gap-[1%]"
          style={{ left: "66.6667%", top: "26%" }}
          aria-label="Voting window host controls"
        >
          {status === "draft" && (
            <button
              className={buttonStyle}
              disabled={busy}
              onClick={() => void mutate("open-window")}
            >
              ▶ Open voting ({poll?.windowMinutes ?? 15} min)
            </button>
          )}
          {live && (
            <>
              <button
                className={buttonStyle}
                disabled={busy}
                onClick={() => void mutate("close-window")}
              >
                ⏹ Close now
              </button>
              <button
                className={buttonStyle}
                disabled={busy}
                onClick={() => void mutate("extend-window")}
              >
                +2 min
              </button>
            </>
          )}
          {closed &&
            compareWith &&
            (["results", "compare", "reveal"] as const).map((mode, index) => (
              <button
                key={mode}
                className={`${buttonStyle} whitespace-nowrap text-[0.75em]`}
                disabled={busy}
                aria-pressed={view === mode}
                onClick={() => void chooseView(mode)}
              >
                {index + 1} /{" "}
                {mode === "results"
                  ? "Results"
                  : mode === "compare"
                    ? "⚖️ Before vs After"
                    : "🔓 Reveal"}
              </button>
            ))}
          {!closed && (
            <button
              className={buttonStyle}
              disabled={busy}
              onClick={() => void mutate("reset-window")}
            >
              ↺ Reset window
            </button>
          )}
        </div>
      )}
      {host && closed && (
        <button
          className={`${buttonStyle} absolute text-[0.75em]`}
          style={{ left: "66.6667%", top: "29%" }}
          disabled={busy}
          onClick={() => void mutate("reset-window")}
        >
          ↺ Reset window
        </button>
      )}
      <div
        className="pointer-events-auto absolute flex items-center justify-center gap-[3%] rounded bg-[var(--deck-panel)] p-[0.4%]"
        style={{ left: "66.6667%", top: "30.9%", width: "30.4167%", height: "15%" }}
        aria-label="Voting window"
      >
        {live ? (
          <>
            <img
              src="/poll-qr.svg"
              alt="Scan to vote"
              className="animate-in fade-in-0 h-full shrink-0 duration-700"
            />
            <Countdown seconds={seconds} duration={(poll?.windowMinutes ?? 15) * 60} />
          </>
        ) : displayedView === "compare" ? (
          <div className="text-center">
            <p>Round 1 (grey) · Round 2 (teal)</p>
            <strong className="mt-2 block text-[var(--deck-teal)]">
              % of voters who got ALL 4 right
            </strong>
            <p className="mt-1 text-[1.4em]">
              {frame?.opening?.exactCorrectPercent ?? "—"}% →{" "}
              {frame?.current.exactCorrectPercent ?? "—"}%
            </p>
          </div>
        ) : displayedView === "reveal" ? (
          <div className="text-center">
            <p>Inspect each answer, then the bonus bugs.</p>
            <button
              className={`${buttonStyle} mt-2`}
              disabled={revealed >= 7}
              onClick={() => setRevealed((value) => Math.min(7, value + 1))}
            >
              {revealed < 6
                ? `Reveal option ${BUG_OPTIONS[revealed]?.id.toUpperCase()} →`
                : revealed === 6
                  ? "Show bonus bugs →"
                  : "All answers revealed"}
            </button>
          </div>
        ) : (
          <strong className="text-center text-[1.3em] text-[var(--deck-teal)]">
            {status === "live"
              ? "Voting window unavailable. Close and reopen it."
              : closed
                ? "Voting closed. Watch the screen 👀"
                : "🐞 Voting opens soon…"}
          </strong>
        )}
      </div>
      <div
        className="absolute flex justify-between bg-[var(--deck-background)]"
        style={{ left: "66.6667%", top: "46%", width: "30.4167%", fontSize: "0.85em" }}
        aria-live="polite"
      >
        <span>
          {frame?.current.total !== undefined
            ? `🔥 ${frame.current.total} engineers voted`
            : "Live results on the host screen"}
        </span>
        {status && (
          <span
            className={`rounded border border-[var(--deck-border)] px-[0.4em] text-[var(--deck-teal)] ${live ? "animate-pulse" : ""}`}
          >
            {status.toUpperCase()}
          </span>
        )}
      </div>
      {(reconnecting || error) && (
        <p
          role="alert"
          className="absolute rounded bg-[var(--deck-panel)] p-[0.4%] text-[var(--deck-amber)]"
          style={{ left: "66.6667%", top: "21%", width: "30.4167%", fontSize: "0.85em" }}
        >
          {error || "Results reconnecting…"}
        </p>
      )}
      <section
        className="absolute bg-[var(--deck-background)]"
        aria-label="Challenge results"
        style={{ left: "66.6667%", top: "48%", width: "30.4167%", height: "40.8%" }}
      >
        {BUG_OPTIONS.map((option, index) => {
          const percent = currentPercent(option.id),
            before = currentPercent(option.id, true),
            delta = percent - before;
          const answered = displayedView === "reveal" && index < revealed && correct.length > 0;
          const right = correct.includes(option.id);
          return (
            <div
              key={option.id}
              style={{ height: "16.5%" }}
              className={`transition-colors duration-500 ${answered ? (right ? "text-[var(--deck-teal)]" : "text-[var(--deck-muted)]") : ""}`}
            >
              <div
                className={`flex justify-between gap-1 leading-tight ${displayedView === "compare" ? "text-[0.9em]" : ""}`}
              >
                <span className="min-w-0">
                  {option.id.toUpperCase()} / {option.label}
                </span>
                {answered ? (
                  <strong className="shrink-0">{right ? "✅" : "❌ Decoy"}</strong>
                ) : (
                  results &&
                  displayedView !== "reveal" && <strong className="shrink-0">{percent}%</strong>
                )}
              </div>
              {displayedView === "compare" ? (
                <div className="mt-[0.1em] flex items-center gap-[2%] text-[0.7em]">
                  <div
                    className="flex-1 space-y-[0.1em]"
                    aria-label={`Round 1 ${before}%; Round 2 ${percent}%`}
                  >
                    {bar(before, true)}
                    {bar(percent)}
                  </div>
                  <span
                    title={option.id === biggestMover.id ? "Biggest mover" : undefined}
                    aria-label={option.id === biggestMover.id ? "Biggest mover" : undefined}
                    className={
                      option.id === biggestMover.id ? "font-bold text-[var(--deck-teal)]" : ""
                    }
                  >
                    {delta >= 0 ? "▲ +" : "▼ −"}
                    {Math.abs(delta)}%
                  </span>
                </div>
              ) : displayedView === "results" && results ? (
                <div className="relative mt-[0.12em]">
                  {bar(percent)}
                  {host && compareWith && frame?.opening?.results && (
                    <span
                      aria-label={`Round 1: ${before}%`}
                      className="absolute inset-y-[-0.15em] w-[2px] bg-[var(--deck-muted)] opacity-60"
                      style={{ left: `${before}%` }}
                    />
                  )}
                </div>
              ) : null}
            </div>
          );
        })}
      </section>
      {displayedView === "reveal" && correct.length > 0 && (
        <>
          {lines.map((line) => (
            <div
              key={line}
              className="absolute bg-[var(--deck-teal)] opacity-15"
              aria-label={`Highlighted code line ${line}`}
              style={{
                left: "2.9167%",
                top: `${((BUG_CODE_GEOMETRY.y + (line - 1) * BUG_CODE_GEOMETRY.lineHeight - 4) / 1080) * 100}%`,
                width: "61.6667%",
                height: `${(34 / 1080) * 100}%`,
              }}
            />
          ))}
          <div
            aria-live="polite"
            className="absolute rounded bg-[var(--deck-panel)] px-[0.7%] py-[0.3%] text-[0.85em]"
            style={{ left: "2.9167%", top: "83.8%", width: "61.6667%", height: "5.5%" }}
          >
            {revealed > 6
              ? BUG_BONUS.map((bonus) => <p key={bonus}>{bonus}</p>)
              : active
                ? BUG_REVEALS[active.id]?.explanation
                : "Use Reveal option A, or press →, to start."}
          </div>
        </>
      )}
    </div>
  );
}
