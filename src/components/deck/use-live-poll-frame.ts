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

export function useLivePollFrame(slug: string, compareWith?: string) {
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
  return { frame, reconnecting };
}
