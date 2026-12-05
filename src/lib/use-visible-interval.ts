import { useEffect, useRef } from "react";

/**
 * Runs `callback` immediately and then every `delayMs` while the page is visible.
 *
 * - Hidden tab: the timer stops; it restarts with an immediate call when the tab is visible again.
 * - A new `callback` (e.g. new inputs) runs immediately; a new `delayMs` only reschedules.
 * - `delayMs === null` stops all calls.
 */
export function useVisibleInterval(callback: () => void, delayMs: number | null) {
  const lastCallback = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (delayMs === null) return;
    const callbackChanged = lastCallback.current !== callback;
    lastCallback.current = callback;
    let timer: number | undefined;
    const stop = () => {
      window.clearInterval(timer);
      timer = undefined;
    };
    const start = (runNow: boolean) => {
      stop();
      if (document.visibilityState === "hidden") return;
      if (runNow) callback();
      timer = window.setInterval(callback, delayMs);
    };
    const onVisibilityChange = () => start(true);
    start(callbackChanged);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [callback, delayMs]);
}
