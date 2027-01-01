import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Episode } from "@/content/types";
import { EP010_NOTES } from "@/content/ep010-notes";
import { buildDeck, slideIndex } from "@/lib/deck-model";
import { Button } from "@/components/ui/button";

const segmentFor = (slideId: string) => {
  if (["cover", "hired-to-do", "time-capsule", "nine-episodes"].includes(slideId))
    return "01 · Nine Episodes Later";
  if (
    [
      "timeline-2026",
      "evidence-agents",
      "evidence-platforms",
      "evidence-models",
      "agent-stack",
      "hosts-verdict",
    ].includes(slideId)
  )
    return "02 · 2026 in Review";
  if (
    [
      "assistant-to-system",
      "agentic-sdlc",
      "value-chain",
      "software-factory",
      "defend-solution",
      "ask-codeshift",
    ].includes(slideId)
  )
    return "03 · Beyond Coding";
  if (
    [
      "what-differentiates",
      "skill-shapes",
      "comb-engineer",
      "six-to-five",
      "comb-profiles",
      "depth-or-dependency",
      "comb-builder",
      "three-ai-skills",
    ].includes(slideId)
  )
    return "04 · Beyond Your Stack";
  if (
    [
      "job-titles",
      "guess-the-job-title",
      "guess-more-titles",
      "guess-answers",
      "hiring-check",
    ].includes(slideId)
  )
    return "05 · Beyond Traditional Job Titles";
  if (["first-25-hours", "host-plans", "next-100-hours", "career-decisions"].includes(slideId))
    return "06 · The 100-Hour Challenge";
  if (["portfolio-2027", "first-steps", "closing"].includes(slideId))
    return "07 · Getting Ready for 2027";
  return "Reference";
};

export function PresenterView({ ep, slideId }: { ep: Episode; slideId?: string | undefined }) {
  const slides = useMemo(() => buildDeck(ep), [ep]);
  const [currentId, setCurrentId] = useState(
    slideId && slides.some((slide) => slide.id === slideId) ? slideId : slides[0]?.id,
  );
  const index = slideIndex(slides, currentId);
  const slide = slides[index];
  const next = slides[index + 1];
  const [progress, setProgress] = useState("");
  const [connected, setConnected] = useState(false);
  const notes = EP010_NOTES[currentId ?? ""];
  const elapsed = slides
    .slice(0, index)
    .reduce((sum, item) => sum + (EP010_NOTES[item.id]?.duration ?? 0), 0);
  const channelName = `codeshift-presentation:${ep.id}`;
  const synchronized = ep.id === "ep010";

  useEffect(() => {
    if (!synchronized) return;
    const channel =
      typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(channelName);
    channel?.addEventListener("message", ({ data }) => {
      if (slides.some((item) => item.id === data?.slide)) {
        setConnected(true);
        setCurrentId(data.slide);
        setProgress(data.last ? ` · Reveal ${data.step + 1}/${data.last + 1}` : "");
      }
    });
    channel?.postMessage("sync");
    return () => channel?.close();
  }, [channelName, slides, synchronized]);

  const move = (nextIndex: number) => {
    if (!synchronized) {
      setCurrentId(slides[Math.max(0, Math.min(slides.length - 1, nextIndex))]?.id ?? currentId);
      return;
    }
    if (!connected) return;
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel(channelName);
      channel.postMessage(nextIndex > index ? "next" : "previous");
      channel.close();
    }
  };

  if (!slide) return null;

  return (
    <div className="min-h-screen bg-background p-5 md:p-8">
      <div className="mx-auto grid max-w-[1500px] gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,.85fr)]">
        <main>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase text-teal">{segmentFor(currentId ?? "")}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Planned start {elapsed.toFixed(1)} min · {slide.id}
                {progress}
              </p>
              {synchronized && !connected && (
                <p>Notes only · Enable Live in the slide window to sync.</p>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => move(index - 1)}
                disabled={synchronized && !connected}
              >
                <ChevronLeft /> Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => move(index + 1)}
                disabled={synchronized && !connected}
              >
                Next <ChevronRight />
              </Button>
            </div>
          </div>
          {notes ? (
            <section className="rounded-lg border border-border bg-card p-6">
              <p className="font-mono text-xs text-muted-foreground">
                CURRENT · {index + 1}/{slides.length}
              </p>
              <h1 className="mt-3 text-3xl font-semibold">{slide.title}</h1>
              <p className="mt-5 text-2xl leading-relaxed" dir="auto">
                {notes.main}
              </p>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {notes.discussion && notes.discussion.length > 0 && (
                  <div>
                    <h2 className="font-mono text-xs uppercase text-teal">Discussion</h2>
                    <ul className="mt-2 space-y-2">
                      {notes.discussion.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {notes.evidence.length > 0 && (
                  <div>
                    <h2 className="font-mono text-xs uppercase text-teal">Evidence</h2>
                    <ul className="mt-2 space-y-2">
                      {notes.evidence.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          ) : (
            <h1>{slide.title}</h1>
          )}
        </main>
        <aside className="rounded-lg border border-border bg-panel p-5">
          <p className="font-mono text-xs uppercase text-teal">Next slide</p>
          <h2 className="mt-2 text-xl font-semibold">{next?.title ?? "Reference complete"}</h2>
          {notes && (
            <div className="mt-6 space-y-5">
              {notes.questions.length > 0 && (
                <section>
                  <h3 className="font-mono text-xs uppercase text-muted-foreground">Questions</h3>
                  <ul className="mt-2 space-y-2">
                    {notes.questions.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </section>
              )}
              {notes.interaction && (
                <section>
                  <h3 className="font-mono text-xs uppercase text-muted-foreground">
                    Expected interaction
                  </h3>
                  <p className="mt-2">{notes.interaction}</p>
                </section>
              )}
              {notes.transition && (
                <section>
                  <h3 className="font-mono text-xs uppercase text-muted-foreground">Transition</h3>
                  <p className="mt-2">{notes.transition}</p>
                </section>
              )}
              {notes.deeper && (
                <section>
                  <h3 className="font-mono text-xs uppercase text-muted-foreground">
                    Deeper point
                  </h3>
                  <p className="mt-2">{notes.deeper}</p>
                </section>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
