import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchLivePoll,
  livePollAction,
  type LivePollSnapshot,
} from "@/lib/episode-live-poll-client";
import { useVisibleInterval } from "@/lib/use-visible-interval";

/** How often a voter's page checks whether voting opened or paused. */
export const VOTE_REFRESH_MS = 5000;

export function EpisodeLivePollVote({ episodeId, pollId }: { episodeId: string; pollId: string }) {
  const [snapshot, setSnapshot] = useState<LivePollSnapshot>();
  const [selected, setSelected] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    const saved = window.localStorage.getItem(`codeshift-vote:${episodeId}:${pollId}`);
    if (saved) {
      setSelected(JSON.parse(saved) as string[]);
      setLocked(true);
    }
  }, [episodeId, pollId]);
  const refresh = useCallback(async () => {
    try {
      const next = await fetchLivePoll(episodeId, pollId);
      if (mounted.current) {
        setSnapshot(next);
        setError("");
      }
    } catch {
      if (mounted.current) setError("Voting is temporarily unavailable.");
    }
  }, [episodeId, pollId]);
  const tick = useCallback(() => void refresh(), [refresh]);
  // A locked-in voter has nothing left to update once the poll has loaded.
  useVisibleInterval(tick, locked && snapshot ? null : VOTE_REFRESH_MS);

  async function submit() {
    if (!selected.length || busy) return;
    setBusy(true);
    try {
      let voterId = window.localStorage.getItem("codeshift-voter-id");
      if (!voterId) {
        voterId = crypto.randomUUID();
        window.localStorage.setItem("codeshift-voter-id", voterId);
      }
      const result = await livePollAction(episodeId, pollId, "vote", {
        voterId,
        optionIds: selected,
      });
      const choices = result.optionIds;
      if (!choices?.length) throw new Error("The server did not confirm your vote.");
      window.localStorage.setItem(`codeshift-vote:${episodeId}:${pollId}`, JSON.stringify(choices));
      setSelected(choices);
      setLocked(true);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Voting is temporarily unavailable.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="poll-page">
      <header className="poll-brand">
        <a href="/" className="poll-brand-name">
          CodeShift
        </a>
      </header>
      <section className="poll-card">
        {!snapshot ? (
          <p>{error || "Loading poll…"}</p>
        ) : (
          <>
            <h1>{snapshot.poll.title}</h1>
            <h2 className="poll-question">{snapshot.poll.question}</h2>
            {snapshot.poll.code && (
              <pre className="overflow-auto rounded bg-secondary p-4 text-xs">
                <code>
                  {snapshot.poll.code
                    .map((line, i) => `${String(i + 1).padStart(2, "0")}  ${line}`)
                    .join("\n")}
                </code>
              </pre>
            )}
            {locked ? (
              <p className="mt-5">✅ Locked in! Watch the screen 👀</p>
            ) : snapshot.state.status !== "open" ? (
              <p className="mt-5">
                🐞 Voting {snapshot.state.status === "paused" ? "is paused" : "opens soon"}…
              </p>
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void submit();
                }}
              >
                <fieldset className="poll-options" disabled={busy}>
                  <legend className="sr-only">
                    Choose {snapshot.poll.multiSelect ? "all that apply" : "one answer"}
                  </legend>
                  {snapshot.poll.options.map((option) => (
                    <label
                      className={`poll-option ${selected.includes(option.id) ? "selected" : ""}`}
                      key={option.id}
                    >
                      <input
                        type={snapshot.poll.multiSelect ? "checkbox" : "radio"}
                        name="option"
                        checked={selected.includes(option.id)}
                        onChange={() =>
                          setSelected((previous) =>
                            snapshot.poll.multiSelect
                              ? previous.includes(option.id)
                                ? previous.filter((id) => id !== option.id)
                                : [...previous, option.id]
                              : [option.id],
                          )
                        }
                      />
                      {option.label}
                    </label>
                  ))}
                </fieldset>
                <button className="poll-submit" disabled={!selected.length || busy}>
                  Lock in my answers
                </button>
              </form>
            )}
          </>
        )}
        {error && snapshot && <p role="alert">{error}</p>}
      </section>
    </main>
  );
}
