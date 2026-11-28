import { useEffect, useState } from "react";
import type { PollResponse } from "@/components/poll-view";

async function getPoll(slug: string, signal: AbortSignal): Promise<PollResponse> {
  const query = new URLSearchParams({ slug, host: "1" });
  let response = await fetch(`/api/polls?${query}`, { signal });
  if (response.status === 401) {
    query.delete("host");
    response = await fetch(`/api/polls?${query}`, { signal });
  }
  if (!response.ok) throw new Error(`Poll request failed: ${response.status}`);
  const data = (await response.json()) as PollResponse;
  if (!data.poll) throw new Error("Poll is unavailable");
  return data;
}

export function LivePollResults({ slug, compareWith }: { slug: string; compareWith?: string }) {
  const [frame, setFrame] = useState<{ current: PollResponse; opening?: PollResponse } | null>(
    null,
  );
  const [reconnecting, setReconnecting] = useState(false);

  useEffect(() => {
    const portrait = window.matchMedia?.("(max-width: 700px) and (orientation: portrait)");
    let controller: AbortController | undefined;
    let timer: number | undefined;
    const syncVisibility = () => {
      if (document.hidden || portrait?.matches) {
        controller?.abort();
        controller = undefined;
        window.clearInterval(timer);
        timer = undefined;
        return;
      }
      if (controller) return;
      const request = new AbortController();
      controller = request;
      let pending = false;
      const refresh = async () => {
        if (pending) return;
        pending = true;
        try {
          const [current, opening] = await Promise.all([
            getPoll(slug, request.signal),
            compareWith ? getPoll(compareWith, request.signal) : Promise.resolve(undefined),
          ]);
          if (!request.signal.aborted) {
            setFrame({ current, ...(opening ? { opening } : {}) });
            setReconnecting(false);
          }
        } catch {
          if (!request.signal.aborted) setReconnecting(true);
        } finally {
          pending = false;
        }
      };
      void refresh();
      timer = window.setInterval(() => void refresh(), 3000);
    };
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    portrait?.addEventListener("change", syncVisibility);
    return () => {
      controller?.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", syncVisibility);
      portrait?.removeEventListener("change", syncVisibility);
    };
  }, [slug, compareWith]);

  const poll = frame?.current.poll;
  const results = frame?.current.results;
  const leader = results?.reduce((max, result) => Math.max(max, result.count), 0) ?? 0;
  const status =
    poll?.status === "live"
      ? "LIVE · Voting open"
      : poll?.status === "closed"
        ? "CLOSED · Final"
        : "DRAFT · Opens soon";

  return (
    <div
      className="pointer-events-none absolute overflow-hidden bg-[var(--deck-panel)] p-[1.7%] text-[var(--deck-foreground)]"
      style={{
        left: "42.1875%",
        top: "30.5556%",
        width: "29.6875%",
        height: "51.8519%",
        fontSize: "clamp(7px, 1.2cqw, 23px)",
      }}
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-2">
        <strong className="text-[var(--deck-teal)]">Live results</strong>
        {poll && (
          <span>
            {poll.status === "live" && (
              <span className="mr-1 inline-block h-[0.5em] w-[0.5em] animate-pulse rounded-full bg-[var(--deck-teal)]" />
            )}
            {status}
          </span>
        )}
      </div>
      {reconnecting && <p className="mt-1 text-[var(--deck-muted)]">Reconnecting…</p>}
      {!frame ? (
        <p className="mt-3 text-[var(--deck-muted)]">Results appear live during the show</p>
      ) : !results ? (
        <p className="mt-3 text-[var(--deck-muted)]">Results appear when the hosts reveal them</p>
      ) : (
        <>
          <p className="mt-2 text-[var(--deck-muted)]">{frame.current.total ?? 0} votes</p>
          {poll?.options.map((option) => {
            const result = results.find((item) => item.optionId === option.id);
            const opening = frame.opening?.results?.find((item) => item.optionId === option.id);
            const percent = Math.max(0, Math.min(100, result?.percent ?? 0));
            const previous = opening && Math.max(0, Math.min(100, opening.percent));
            return (
              <div key={option.id} className="mt-[3%]">
                <div className="flex justify-between gap-1">
                  <span>{option.label}</span>
                  <span>
                    {percent}% ({result?.count ?? 0})
                  </span>
                </div>
                <div className="relative mt-1 h-[0.55em] bg-[var(--deck-border)]">
                  <div
                    className={`h-full transition-[width] duration-500 ${
                      leader > 0 && result?.count === leader
                        ? "bg-[var(--deck-teal)]"
                        : "bg-[var(--deck-muted)]"
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                  {previous !== undefined && (
                    <span
                      className="absolute inset-y-[-0.2em] w-[2px] bg-[var(--deck-foreground)]"
                      style={{ left: `${previous}%` }}
                    />
                  )}
                </div>
                {previous !== undefined && (
                  <div className="text-[var(--deck-muted)]">Opening vote: {previous}%</div>
                )}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}
