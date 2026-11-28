import { BUG_OPTIONS } from "@/content/ep005-bug-challenge";
import { useLivePollFrame } from "./use-live-poll-frame";

export function SpotTheBugsResults({ slug, compareWith }: { slug: string; compareWith?: string }) {
  const { frame, reconnecting } = useLivePollFrame(slug, compareWith);
  const host = frame?.current.hostAuthorized === true;
  const poll = frame?.current.poll;
  const results = host ? frame?.current.results : undefined;
  return (
    <div
      className="pointer-events-none absolute inset-0 text-[var(--deck-foreground)]"
      style={{ fontSize: "clamp(7px, 0.9cqw, 18px)" }}
    >
      <div
        className="absolute flex justify-between gap-2 bg-[var(--deck-background)]"
        style={{ left: "76.05%", top: "40%", width: "21%" }}
        aria-live="polite"
      >
        <span>
          {host
            ? `🔥 ${frame.current.total ?? 0} engineers voted`
            : "Live results on the host screen"}
        </span>
        {poll && (
          <span className="text-[var(--deck-teal)]">
            {poll.status === "live" && (
              <span className="mr-1 inline-block h-[0.5em] w-[0.5em] animate-pulse rounded-full bg-[var(--deck-teal)]" />
            )}
            {poll.status.toUpperCase()}
          </span>
        )}
      </div>
      {reconnecting && (
        <p
          role="status"
          className="absolute text-[var(--deck-amber)]"
          style={{ left: "66.6667%", top: "45.7%", width: "30.4167%", fontSize: "0.85em" }}
        >
          Results reconnecting…
        </p>
      )}
      <section
        className="absolute bg-[var(--deck-background)]"
        aria-label="Challenge results"
        style={{ left: "66.6667%", top: "48.1%", width: "30.4167%", height: "40.7%" }}
      >
        {BUG_OPTIONS.map((option) => {
          const result = results?.find((item) => item.optionId === option.id);
          const percent = Math.max(0, Math.min(100, result?.percent ?? 0));
          const opening = host
            ? frame?.opening?.results?.find((item) => item.optionId === option.id)
            : undefined;
          return (
            <div key={option.id} style={{ height: "16.5%" }}>
              <div className="flex justify-between gap-1 leading-tight">
                <span className="min-w-0">
                  {option.id.toUpperCase()} / {option.label}
                </span>
                {results && <strong className="shrink-0">{percent}%</strong>}
              </div>
              {results && (
                <div className="relative mt-[0.12em] h-[0.35em] bg-[var(--deck-border)]">
                  <div
                    className="h-full bg-[var(--deck-teal)] transition-[width] duration-500"
                    style={{ width: `${percent}%` }}
                  />
                  {opening && (
                    <span
                      aria-label={`Round 1: ${opening.percent}%`}
                      className="absolute inset-y-[-0.15em] w-[2px] bg-[var(--deck-muted)] opacity-60"
                      style={{ left: `${Math.max(0, Math.min(100, opening.percent))}%` }}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
