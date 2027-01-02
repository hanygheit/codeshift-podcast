import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Episode } from "@/content/types";
import { buildDeck, slideIndex } from "@/lib/deck-model";
import { parseHostNotes } from "@/lib/host-notes";
import { Button } from "@/components/ui/button";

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
  const [markdown, setMarkdown] = useState("");
  const [message, setMessage] = useState("");
  const notes = useMemo(() => parseHostNotes(markdown), [markdown]);
  const note = notes[currentId ?? ""];
  const channelName = `codeshift-presentation:${ep.id}`;
  const storageKey = `codeshift:host-notes:${ep.id}`;
  const synchronized = ep.id === "ep010";

  useEffect(() => {
    try {
      setMarkdown(localStorage.getItem(storageKey) ?? "");
    } catch {
      // Storage can be blocked. The file then has to be picked again after a reload.
    }
  }, [storageKey]);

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

  const load = async (file: File | undefined) => {
    if (!file) return;
    const value = await file.text();
    const found = slides.filter((item) => parseHostNotes(value)[item.id]).length;
    if (!found) {
      setMessage("No slide notes found in this file. Nothing changed.");
      return;
    }
    setMarkdown(value);
    try {
      localStorage.setItem(storageKey, value);
      setMessage(`Notes loaded for ${found} slides. They stay in this browser only.`);
    } catch {
      setMessage(`Notes loaded for ${found} slides, until this page is reloaded.`);
    }
  };
  const remove = () => {
    setMarkdown("");
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Nothing was stored.
    }
    setMessage("Notes removed from this browser.");
  };
  const move = (nextIndex: number) => {
    if (!synchronized) {
      setCurrentId(slides[Math.max(0, Math.min(slides.length - 1, nextIndex))]?.id ?? currentId);
      return;
    }
    if (!connected || typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel(channelName);
    channel.postMessage(nextIndex > index ? "next" : "previous");
    channel.close();
  };

  if (!slide) return null;

  return (
    <div className="min-h-screen bg-background p-5 md:p-8">
      <div className="mx-auto grid max-w-[1500px] gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,.85fr)]">
        <main>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase text-teal">{slide.section}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {note ? `Start ${note.start} · ${note.minutes} min · ` : ""}
                {slide.id}
                {progress}
              </p>
              {synchronized && !connected && (
                <p>Not connected · Enable Live in the slide window to sync.</p>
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
          <section className="rounded-lg border border-border bg-card p-6">
            <p className="font-mono text-xs text-muted-foreground">
              CURRENT · {index + 1}/{slides.length}
            </p>
            <h1 className="mt-3 text-3xl font-semibold">{slide.title}</h1>
            {note && (
              <div className="mt-5 space-y-4" dir="rtl" lang="ar">
                {note.lines.map((line, i) => (
                  <p key={i} dir="auto" className="text-xl leading-relaxed">
                    {line.label && <strong className="text-teal">{line.label}: </strong>}
                    <bdi>{line.text}</bdi>
                  </p>
                ))}
              </div>
            )}
          </section>
        </main>
        <aside className="space-y-5 self-start rounded-lg border border-border bg-panel p-5">
          <div>
            <p className="font-mono text-xs uppercase text-teal">Next slide</p>
            <h2 className="mt-2 text-xl font-semibold">{next?.title ?? "Reference complete"}</h2>
          </div>
          <div className="border-t pt-4 text-sm">
            <label className="block font-semibold">
              Host notes (.md)
              <input
                type="file"
                accept=".md,.txt,text/markdown,text/plain"
                className="mt-2 block w-full font-normal"
                onChange={(event) => void load(event.currentTarget.files?.[0])}
              />
            </label>
            <p role="status" className="mt-2 text-muted-foreground">
              {message}
            </p>
            {markdown && (
              <Button variant="outline" size="sm" className="mt-2" onClick={remove}>
                Remove notes
              </Button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
