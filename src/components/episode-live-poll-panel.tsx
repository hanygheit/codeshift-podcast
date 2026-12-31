import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  fetchLivePoll,
  livePollAction,
  type LivePollAnswers,
  type LivePollResults,
  type LivePollSnapshot,
} from "@/lib/episode-live-poll-client";
import { useVisibleInterval } from "@/lib/use-visible-interval";

type View = "question" | "results" | "compare" | "reveal";

/** Refresh while voting is open or live counts are on screen. */
export const LIVE_REFRESH_MS = 2000;
/** Refresh while the poll is closed or paused, to notice the host opening it. */
export const IDLE_REFRESH_MS = 30_000;

const pct = (value: number, total: number) => `${(value / total) * 100}%`;

export function EpisodeLivePollPanel({
  episodeId,
  pollId,
  overlay = false,
  hostControls = true,
  showCode = false,
  fallbackOptions = [],
  fallbackCode,
  fallbackQuestion,
  liveRefreshMs = LIVE_REFRESH_MS,
  idleRefreshMs = IDLE_REFRESH_MS,
}: {
  episodeId: string;
  pollId: string;
  overlay?: boolean;
  hostControls?: boolean;
  showCode?: boolean;
  fallbackOptions?: string[];
  fallbackCode?: string[] | undefined;
  fallbackQuestion?: string | undefined;
  liveRefreshMs?: number;
  idleRefreshMs?: number;
}) {
  const [snapshot, setSnapshot] = useState<LivePollSnapshot>();
  const [previous, setPrevious] = useState<LivePollResults>();
  const [answers, setAnswers] = useState<LivePollAnswers>();
  const [pin, setPin] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [prompt, setPrompt] = useState(false);
  const [hostMenu, setHostMenu] = useState(false);
  const [view, setView] = useState<View>("question");
  const [step, setStep] = useState(0);
  const [qr, setQr] = useState("");
  const [error, setError] = useState("");
  const [reconnecting, setReconnecting] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPin(window.sessionStorage.getItem("codeshift-host-pin") ?? "");
  }, []);
  const refresh = useCallback(async () => {
    try {
      const current = await fetchLivePoll(episodeId, pollId);
      let next = current;
      if ((view === "results" || view === "compare") && (pin || current.ended)) {
        next = await fetchLivePoll(episodeId, pollId, "results", pin);
        if (view === "compare" && current.poll.compareWith) {
          const before = await fetchLivePoll(episodeId, current.poll.compareWith, "results", pin);
          setPrevious(before.results);
        }
      }
      setSnapshot(next);
      setReconnecting(false);
    } catch (reason) {
      console.error("Episode poll refresh failed", reason);
      setReconnecting(true);
    }
  }, [episodeId, pollId, pin, view]);
  const poll = snapshot?.poll;
  const live =
    !snapshot ||
    snapshot.state.status === "open" ||
    ((view === "results" || view === "compare") && !snapshot.ended);
  const tick = useCallback(() => void refresh(), [refresh]);
  useVisibleInterval(tick, live ? liveRefreshMs : idleRefreshMs);
  useEffect(() => {
    const url = `${window.location.origin}/vote/${episodeId}/${pollId}`;
    let active = true;
    QRCode.toDataURL(url, { errorCorrectionLevel: "M", margin: 2 }).then(
      (data) => {
        if (active) setQr(data);
      },
      (reason) => {
        console.error("QR generation failed", reason);
        if (active) setError("QR unavailable; use the vote link.");
      },
    );
    return () => {
      active = false;
    };
  }, [episodeId, pollId]);

  const authorized = !!pin || !!snapshot?.ended;
  const presentation = poll?.presentation;
  const slideCode = overlay ? presentation?.slideCode : undefined;
  const results = snapshot?.results;
  const active = poll?.options[step - 1];
  const highlight = active && answers?.highlightLines[active.id];
  const voteUrl = `/vote/${episodeId}/${pollId}`;

  async function unlock() {
    setBusy(true);
    setError("");
    try {
      await livePollAction(episodeId, pollId, "verify-pin", { pin: pinInput });
      window.sessionStorage.setItem("codeshift-host-pin", pinInput);
      setPin(pinInput);
      setHostMenu(true);
      setPinInput("");
      setPrompt(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Wrong PIN");
    } finally {
      setBusy(false);
    }
  }
  async function act(action: string) {
    if (
      action === "reset" &&
      !window.confirm("Reset this poll to preview? Existing votes are kept.")
    )
      return;
    setBusy(true);
    setError("");
    try {
      const reply = await livePollAction(episodeId, pollId, action, { pin });
      if (!reply.state) throw new Error("The server did not confirm the poll state.");
      const nextState = reply.state;
      setSnapshot((current) =>
        current
          ? { ...current, state: nextState, ended: current.ended || nextState.liveEnded }
          : current,
      );
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The poll could not be updated.");
    } finally {
      setBusy(false);
    }
  }
  async function choose(next: View) {
    if (!authorized) {
      setPrompt(true);
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (next === "reveal") {
        if (!snapshot?.ended) await livePollAction(episodeId, pollId, "reveal", { pin });
        const answerData = await fetchLivePoll(episodeId, pollId, "answers", pin);
        setAnswers(answerData.answers);
        setStep(0);
      }
      setView(next);
      setHostMenu(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Results reconnecting…");
    } finally {
      setBusy(false);
    }
  }
  const button =
    "rounded-md border border-current px-2 py-1 font-semibold hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50";
  return (
    <>
      {slideCode &&
        view === "reveal" &&
        highlight?.map((line) => (
          <div
            key={line}
            className="pointer-events-none absolute bg-[var(--deck-teal)] opacity-20"
            style={{
              left: pct(slideCode.x, 1920),
              top: pct(slideCode.y + (line - 1) * slideCode.lineHeight - 4, 1080),
              width: pct(slideCode.width, 1920),
              height: pct(slideCode.lineHeight, 1080),
            }}
          />
        ))}
      {slideCode && view === "reveal" && answers && (
        <div
          aria-live="polite"
          className="absolute rounded bg-[var(--deck-panel)] p-[0.7%] text-[var(--deck-foreground)]"
          style={{
            left: pct(slideCode.x, 1920),
            top: pct(slideCode.answerY, 1080),
            width: pct(slideCode.width, 1920),
            fontSize: "clamp(8px, 0.9cqw, 18px)",
          }}
        >
          {step > (poll?.options.length ?? 0)
            ? answers.bonus.map((note) => <p key={note}>{note}</p>)
            : active && answers.explanations[active.id]}
        </div>
      )}
      <section
        aria-label="Episode poll controls and results"
        className={
          overlay
            ? "absolute overflow-auto rounded-xl border border-[var(--deck-border)] bg-[var(--deck-panel)] p-[1.2%] text-[var(--deck-foreground)] shadow-xl"
            : "mt-4 rounded-lg border p-4"
        }
        style={
          overlay
            ? {
                left: "65.5%",
                top: "23%",
                width: "32.5%",
                height: "70%",
                fontSize:
                  view === "question" ? "clamp(8px, 0.9cqw, 18px)" : "clamp(8px, 0.8cqw, 16px)",
              }
            : undefined
        }
      >
        {overlay && (
          <p className="mb-2 font-mono uppercase tracking-wider text-[var(--deck-teal)]">
            Live poll
          </p>
        )}
        {hostControls && (
          <button
            className={button}
            onClick={() => (pin ? setHostMenu(!hostMenu) : setPrompt(!prompt))}
          >
            🔑 Host{pin ? " ✓" : ""}
          </button>
        )}
        {prompt && (
          <form
            className="my-2 flex gap-1"
            onSubmit={(event) => {
              event.preventDefault();
              void unlock();
            }}
          >
            <label className="sr-only" htmlFor={`pin-${pollId}-${overlay}`}>
              Host PIN
            </label>
            <input
              id={`pin-${pollId}-${overlay}`}
              type="password"
              value={pinInput}
              onChange={(event) => setPinInput(event.target.value)}
              className="w-24 rounded border bg-background px-2 text-foreground"
              placeholder="PIN"
            />
            <button className={button} disabled={busy}>
              Unlock
            </button>
          </form>
        )}
        {pin && hostControls && hostMenu && (
          <div className="my-2 flex flex-wrap gap-1">
            <button className={button} disabled={busy} onClick={() => void act("open")}>
              ▶ Open voting
            </button>
            <button className={button} disabled={busy} onClick={() => void act("pause")}>
              ⏸ Pause
            </button>
            <button className={button} disabled={busy} onClick={() => void act("reset")}>
              ↺ Reset
            </button>
            <button className={button} disabled={busy} onClick={() => void act("end-live")}>
              🏁 End live
            </button>
          </div>
        )}
        {reconnecting && <p role="status">Results reconnecting…</p>}
        {error && <p role="alert">{error}</p>}
        {!poll ? (
          <>
            {showCode && fallbackQuestion && (
              <p className="my-3 font-semibold">{fallbackQuestion}</p>
            )}
            {showCode && fallbackCode && (
              <pre className="my-3 overflow-x-auto rounded bg-secondary p-3 text-xs">
                <code>
                  {fallbackCode
                    .map((line, i) => `${String(i + 1).padStart(2, "0")}  ${line}`)
                    .join("\n")}
                </code>
              </pre>
            )}
            {reconnecting && (
              <div className="my-2 flex items-center gap-2">
                {qr && (
                  <img
                    src={qr}
                    alt="Scan to vote"
                    className={
                      overlay
                        ? view === "question"
                          ? "w-[34%] bg-white"
                          : "w-[22%] bg-white"
                        : "w-32 max-w-[25%] bg-white"
                    }
                  />
                )}
                <a href={voteUrl} className="break-all underline">
                  {voteUrl}
                </a>
              </div>
            )}
            {fallbackOptions.map((option) => (
              <p className="mt-2" key={option}>
                {option}
              </p>
            ))}
          </>
        ) : (
          <>
            {showCode && <p className="my-3 font-semibold">{poll.question}</p>}
            {showCode && (poll.code ?? fallbackCode) && (
              <pre className="my-3 overflow-x-auto rounded bg-secondary p-3 text-xs">
                <code>
                  {(poll.code ?? fallbackCode ?? [])
                    .map((line, i) => `${String(i + 1).padStart(2, "0")}  ${line}`)
                    .join("\n")}
                </code>
              </pre>
            )}
            {snapshot.state.status === "open" ? (
              <div className="my-2 flex items-center gap-2 animate-in fade-in duration-700">
                {qr && (
                  <img
                    src={qr}
                    alt="Scan to vote"
                    className={
                      overlay
                        ? view === "question"
                          ? "w-[34%] bg-white"
                          : "w-[22%] bg-white"
                        : "w-32 max-w-[25%] bg-white"
                    }
                  />
                )}
                <a href={voteUrl} className="break-all underline">
                  {voteUrl}
                </a>
              </div>
            ) : (
              <p className="my-3">
                {snapshot.state.status === "paused" ? "Voting paused" : "🐞 Voting opens soon…"}
              </p>
            )}
            {(hostControls || snapshot.ended) && (
              <div className="my-2 flex flex-wrap gap-1">
                {!presentation?.revealOnly && (
                  <button className={button} disabled={busy} onClick={() => void choose("results")}>
                    📊 Show results
                  </button>
                )}
                {!presentation?.revealOnly && poll.compareWith && (
                  <button className={button} disabled={busy} onClick={() => void choose("compare")}>
                    ⚖️ Before vs After
                  </button>
                )}
                {poll.hasAnswers && (
                  <button className={button} disabled={busy} onClick={() => void choose("reveal")}>
                    {presentation?.revealLabel ?? "🔓 Reveal answers"}
                  </button>
                )}
                {view !== "question" && (
                  <button className={button} onClick={() => setView("question")}>
                    Question
                  </button>
                )}
              </div>
            )}
            {view === "question" &&
              poll.options.map((option) => (
                <p className="mt-2" key={option.id}>
                  {option.label}
                </p>
              ))}
            {(view === "results" || view === "compare") && results && (
              <>
                <p>
                  {results.total} voters
                  {view === "compare" && previous
                    ? ` · All correct: ${previous.exactCorrectPercent}% → ${results.exactCorrectPercent}%`
                    : ""}
                </p>
                {poll.options.map((option) => {
                  const current = results.options.find((item) => item.id === option.id);
                  const before = previous?.options.find((item) => item.id === option.id);
                  const delta = (current?.percent ?? 0) - (before?.percent ?? 0);
                  return (
                    <div key={option.id} className="mt-1">
                      <div className="flex justify-between gap-1">
                        <span>{option.label}</span>
                        <strong>
                          {current?.count ?? 0} / {current?.percent ?? 0}%
                        </strong>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="flex-1 space-y-0.5">
                          {view === "compare" && before && (
                            <div
                              className="h-1 bg-gray-500"
                              style={{ width: `${before.percent}%` }}
                            />
                          )}
                          <div
                            className="h-1 bg-teal-500 transition-[width] duration-500"
                            style={{ width: `${current?.percent ?? 0}%` }}
                          />
                        </div>
                        {view === "compare" && before && (
                          <span className="shrink-0">
                            {before.percent}% → {current?.percent ?? 0}%{" "}
                            {delta >= 0 ? "▲ +" : "▼ −"}
                            {Math.abs(delta)}%
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
            {view === "reveal" && answers && (
              <>
                <button
                  className={button}
                  disabled={step > poll.options.length}
                  onClick={() => setStep((n) => n + 1)}
                >
                  {step < poll.options.length
                    ? "Reveal next answer"
                    : step === poll.options.length
                      ? "Show bonus"
                      : "All answers revealed"}
                </button>
                {poll.options.slice(0, step).map((option) => (
                  <p key={option.id}>
                    {answers.correctOptionIds.includes(option.id) ? "✅" : "❌"} {option.label}
                  </p>
                ))}
                {!slideCode && active && <p className="mt-2">{answers.explanations[active.id]}</p>}
                {!slideCode &&
                  step > poll.options.length &&
                  answers.bonus.map((note) => <p key={note}>{note}</p>)}
              </>
            )}
          </>
        )}
      </section>
    </>
  );
}
