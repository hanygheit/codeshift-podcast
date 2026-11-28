import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";

type PollOption = { id: string; label: string; description: string };
type PollResult = { optionId: string; count: number; percent: number };
export type PollData = {
  id: string;
  slug: string;
  episodeNumber: number | null;
  title: string;
  question: string;
  options: PollOption[];
  status: "draft" | "live" | "open" | "closed";
  resultsRevealed: boolean;
  allowMultiple?: boolean;
  correctOptionIds?: string[];
  closesAt?: string | null;
  windowMinutes?: number;
};
export type PollResponse = {
  poll: PollData | null;
  total?: number;
  results?: PollResult[];
  myVote?: string;
  myVotes?: string[];
  hostAuthorized?: boolean;
  exactCorrectPercent?: number | undefined;
  alreadyVoted?: boolean;
  error?: string;
  serverNow?: string;
};

export function PollView({ slug, hostMode = false }: { slug?: string; hostMode?: boolean }) {
  const [data, setData] = useState<PollResponse | null>(null);
  const [selected, setSelected] = useState("");
  const [selectedVotes, setSelectedVotes] = useState<string[]>([]);
  const currentSlug = useRef<string | null>(null);
  const lockedVotes = useRef<{ slug: string; votes: string[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (slug) params.set("slug", slug);
      if (hostMode) params.set("host", "1");
      const response = await fetch(`/api/polls${params.size ? `?${params}` : ""}`);
      const result = (await response.json()) as PollResponse;
      if (!response.ok) throw new Error(result.error ?? "Live poll is not available.");
      if (currentSlug.current !== (result.poll?.slug ?? null)) {
        setSelected("");
        setSelectedVotes([]);
        currentSlug.current = result.poll?.slug ?? null;
      }
      if (result.poll?.allowMultiple) {
        const votes = result.myVotes?.length
          ? result.myVotes
          : lockedVotes.current?.slug === result.poll.slug
            ? lockedVotes.current.votes
            : undefined;
        if (votes) {
          result.myVotes = votes;
          lockedVotes.current = { slug: result.poll.slug, votes };
          setSelectedVotes(votes);
        }
      }
      setData(result);
      setError("");
      if (result.myVote) setSelected(result.myVote);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Live poll is not available.");
    } finally {
      setLoading(false);
    }
  }, [hostMode, slug]);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 4000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  async function submitVote() {
    if (
      !data?.poll ||
      submitting ||
      (data.poll.allowMultiple ? !selectedVotes.length || !!data.myVotes?.length : !selected)
    )
      return;
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operation: "vote",
          slug: data.poll.slug,
          ...(data.poll.allowMultiple ? { optionIds: selectedVotes } : { optionId: selected }),
        }),
      });
      const result = (await response.json()) as Partial<PollResponse>;
      if (!response.ok) throw new Error(result.error ?? "Your vote could not be submitted.");
      if (data.poll.allowMultiple) {
        const votes = result.myVotes?.length ? result.myVotes : selectedVotes;
        lockedVotes.current = { slug: data.poll.slug, votes };
        setSelectedVotes(votes);
        setData({ ...data, ...result, poll: result.poll ?? data.poll, myVotes: votes });
      }
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your vote could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  const poll = data?.poll;
  // "open" polls (embedded on an episode page) accept votes outside the live session and show
  // results to a participant once the API returns them, i.e. after they have voted; votes are final.
  const accepting = poll?.status === "live" || poll?.status === "open";
  const multi = !!poll?.allowMultiple;
  const finalVote = multi ? !!data?.myVotes?.length : poll?.status === "open" && !!data?.myVote;
  const resultsVisible =
    !!poll &&
    (hostMode || poll.resultsRevealed || (poll.status === "open" && Array.isArray(data?.results)));
  const resultMap = new Map((data?.results ?? []).map((result) => [result.optionId, result]));
  const leader = resultsVisible
    ? (data?.results ?? []).reduce<PollResult | null>(
        (best, result) => (!best || result.count > best.count ? result : best),
        null,
      )
    : null;

  return (
    <main className={`poll-page ${hostMode ? "poll-results-screen" : ""}`}>
      <header className="poll-brand">
        <Link to="/" className="poll-brand-name">
          CodeShift
        </Link>
        <span>Software Engineering in the AI Era</span>
      </header>
      {loading ? (
        <section className="poll-card poll-state" aria-live="polite">
          Loading live poll…
        </section>
      ) : error && !poll ? (
        <section className="poll-card poll-state" role="alert">
          <h1>Poll unavailable</h1>
          <p>{error}</p>
        </section>
      ) : !poll ? (
        <section className="poll-card poll-state">
          <span className="poll-eyebrow">CODESHIFT LIVE</span>
          <h1>No live poll right now. Check back during our next CodeShift episode!</h1>
        </section>
      ) : (
        <section className="poll-card">
          <div className="poll-heading">
            <div>
              <span className="poll-eyebrow">
                {poll.episodeNumber ? `EP${String(poll.episodeNumber).padStart(3, "0")} · ` : ""}
                {poll.status === "live"
                  ? "LIVE POLL"
                  : poll.status === "open"
                    ? "OPEN POLL"
                    : "ARCHIVED POLL"}
              </span>
              <h1>{poll.title}</h1>
            </div>
            <span className={`poll-status ${poll.status}`}>{poll.status}</span>
          </div>
          <h2 className="poll-question">{poll.question}</h2>
          {accepting && !hostMode ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void submitVote();
              }}
            >
              <fieldset className="poll-options" disabled={submitting || finalVote}>
                <legend className="sr-only">
                  {multi ? "Choose all answers that apply" : "Choose one answer"}
                </legend>
                {poll.options.map((option) => (
                  <label
                    className={`poll-option ${(multi ? selectedVotes.includes(option.id) : selected === option.id) ? "selected" : ""}`}
                    key={option.id}
                  >
                    <input
                      type={multi ? "checkbox" : "radio"}
                      name="poll-option"
                      value={option.id}
                      checked={multi ? selectedVotes.includes(option.id) : selected === option.id}
                      onChange={() => {
                        if (submitting || finalVote) return;
                        if (multi)
                          setSelectedVotes((votes) =>
                            votes.includes(option.id)
                              ? votes.filter((id) => id !== option.id)
                              : [...votes, option.id],
                          );
                        else setSelected(option.id);
                      }}
                    />
                    <span className="poll-option-copy">
                      <strong>{option.label}</strong>
                      <span>{option.description}</span>
                    </span>
                    {resultsVisible && (
                      <span className="poll-inline-percent">
                        {resultMap.get(option.id)?.percent ?? 0}%
                      </span>
                    )}
                  </label>
                ))}
              </fieldset>
              {multi && finalVote && (
                <p className="poll-thanks" role="status">
                  ✅ Locked in! Watch the screen
                </p>
              )}
              {!multi && data?.myVote && !resultsVisible && (
                <p className="poll-thanks" role="status">
                  Thanks — your vote is in. You can change it while the poll is live.
                </p>
              )}
              {resultsVisible && (
                <PollResults
                  poll={poll}
                  resultMap={resultMap}
                  leader={leader}
                  total={data?.total ?? 0}
                  exactCorrectPercent={data?.exactCorrectPercent}
                />
              )}
              {!finalVote && (
                <button
                  type="submit"
                  className="poll-submit"
                  disabled={(multi ? !selectedVotes.length : !selected) || submitting}
                >
                  {submitting
                    ? "Submitting…"
                    : multi
                      ? "Submit my answers"
                      : data?.myVote
                        ? "Update my vote"
                        : "Vote"}
                </button>
              )}
            </form>
          ) : accepting && hostMode ? (
            <PollResults
              poll={poll}
              resultMap={resultMap}
              leader={leader}
              total={data?.total ?? 0}
              exactCorrectPercent={data?.exactCorrectPercent}
            />
          ) : (
            <>
              <p className="poll-closed-message">
                {poll.closesAt || multi
                  ? "Voting closed. Watch the screen 👀"
                  : "This poll is closed. Thanks for being part of the conversation."}
              </p>
              {resultsVisible && (
                <PollResults
                  poll={poll}
                  resultMap={resultMap}
                  leader={leader}
                  total={data?.total ?? 0}
                  exactCorrectPercent={data?.exactCorrectPercent}
                />
              )}
            </>
          )}
          {error && (
            <p className="poll-error" role="alert">
              {error}
            </p>
          )}
          {!hostMode && accepting && !resultsVisible && !data?.myVote && !data?.myVotes?.length && (
            <p className="poll-privacy">
              {multi ? "One anonymous submission" : "One anonymous answer"} per browser. No name or
              account required.
            </p>
          )}
          {hostMode && (
            <p className="poll-privacy">
              Host view · results refresh automatically ·{" "}
              {poll.resultsRevealed ? "public results revealed" : "public results hidden"}
            </p>
          )}
        </section>
      )}
      {!hostMode && (
        <a className="poll-qr-link" href="/poll-qr.svg">
          Scan to Vote Live · permanent QR
        </a>
      )}
      {hostMode && (
        <Link className="poll-back-link" to="/admin/polls">
          Back to poll management
        </Link>
      )}
    </main>
  );
}

function PollResults({
  poll,
  resultMap,
  leader,
  total,
  exactCorrectPercent,
}: {
  poll: PollData;
  resultMap: Map<string, PollResult>;
  leader: PollResult | null;
  total: number;
  exactCorrectPercent?: number | undefined;
}) {
  return (
    <section className="poll-results" aria-label="Poll results">
      <div className="poll-results-heading">
        <h3>Live results</h3>
        <strong>
          {total}{" "}
          {poll.allowMultiple ? (total === 1 ? "voter" : "voters") : total === 1 ? "vote" : "votes"}
        </strong>
      </div>
      {poll.allowMultiple && poll.resultsRevealed && exactCorrectPercent !== undefined && (
        <p>{exactCorrectPercent}% selected exactly the correct answers</p>
      )}
      {poll.options.map((option) => {
        const result = resultMap.get(option.id);
        const percent = result?.percent ?? 0;
        const isLeader = !!leader && result?.count === leader.count && leader.count > 0;
        return (
          <div className={`poll-result ${isLeader ? "leader" : ""}`} key={option.id}>
            <div className="poll-result-label">
              <span>
                {option.label}
                {isLeader && <b> LEADING</b>}
                {poll.resultsRevealed && poll.correctOptionIds?.includes(option.id) && (
                  <b> CORRECT</b>
                )}
              </span>
              <strong>
                {percent}% <small>({result?.count ?? 0})</small>
              </strong>
            </div>
            <div
              className="poll-result-track"
              role="progressbar"
              aria-label={`${option.label}: ${percent}%`}
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${percent}%` }} />
            </div>
          </div>
        );
      })}
    </section>
  );
}
