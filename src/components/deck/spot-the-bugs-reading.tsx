import {
  BUG_BONUS,
  BUG_CODE,
  BUG_OPTIONS,
  BUG_QUESTION,
  BUG_REVEALS,
} from "@/content/ep005-bug-challenge";

export function SpotTheBugsReadingCode() {
  return (
    <section className="mt-5" aria-label="Bug challenge code">
      <h2 className="font-semibold">Illustrative example</h2>
      <pre className="mt-3 overflow-x-auto rounded-lg bg-secondary p-3 font-mono text-xs leading-relaxed">
        <code>
          {BUG_CODE.map((line, index) => `${String(index + 1).padStart(2, "0")}  ${line}`).join(
            "\n",
          )}
        </code>
      </pre>
      <p className="mt-4 font-semibold">{BUG_QUESTION}</p>
      <img
        src="/poll-qr.svg"
        width={180}
        height={180}
        alt="Permanent QR: scan to vote at /poll"
        className="mt-4"
      />
    </section>
  );
}

export function SpotTheBugsReadingAnswers() {
  return (
    <details className="mt-7 border-t pt-5">
      <summary className="cursor-pointer font-semibold text-teal">Spoiler: answers</summary>
      <div className="mt-4 space-y-4">
        {BUG_OPTIONS.map((option) => (
          <p key={option.id}>{BUG_REVEALS[option.id]?.explanation}</p>
        ))}
        <h2 className="font-semibold">Bonus bugs</h2>
        {BUG_BONUS.map((bonus) => (
          <p key={bonus}>{bonus}</p>
        ))}
      </div>
    </details>
  );
}
