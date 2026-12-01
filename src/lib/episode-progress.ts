const LAST_EPISODE_KEY = "codeshift:last-episode";

export function getLastEpisodeId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(LAST_EPISODE_KEY);
  } catch {
    return null;
  }
}

export function recordLastEpisode(id: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAST_EPISODE_KEY, id);
  } catch {
    // Continue browsing when storage is disabled or unavailable.
  }
}
