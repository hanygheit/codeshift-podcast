import { useCallback, useEffect, useState } from "react";
import type { PollResponse } from "@/components/poll-view";

async function getPoll(slug: string, signal: AbortSignal): Promise<PollResponse> {
  const query = new URLSearchParams({ slug, host: "1" });
  let response = await fetch(`/api/polls?${query}`, { signal });
  const hostNotConfigured =
    response.status === 503 &&
    ((await response.json()) as { error?: string }).error?.startsWith(
      "Host PIN is not configured.",
    );
  if (response.status === 401 || hostNotConfigured) {
    query.delete("host");
    response = await fetch(`/api/polls?${query}`, { signal });
  }
  if (!response.ok) throw new Error(`Poll request failed: ${response.status}`);
  const data = (await response.json()) as PollResponse;
  if (!data.poll) throw new Error("Poll is unavailable");
  return data;
}

export function useLivePollFrame(slug: string, compareWith?: string) {
  const [frame, setFrame] = useState<{
    current: PollResponse;
    opening?: PollResponse;
    receivedAt: number;
  } | null>(null);
  const [reconnecting, setReconnecting] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const refresh = useCallback(() => setRefreshVersion((version) => version + 1), []);
  const applySnapshot = useCallback((current: PollResponse) => {
    setFrame((previous) => ({
      ...previous,
      current,
      receivedAt: Date.now(),
    }));
  }, []);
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
            setFrame({ current, ...(opening ? { opening } : {}), receivedAt: Date.now() });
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
  }, [slug, compareWith, refreshVersion]);
  return { frame, reconnecting, refresh, applySnapshot };
}
