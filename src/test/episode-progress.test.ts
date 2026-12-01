import { afterEach, describe, expect, it, vi } from "vitest";
import { getLastEpisodeId, recordLastEpisode } from "@/lib/episode-progress";

describe("episode progress", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("remembers the last opened episode", () => {
    let stored: string | null = null;
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => stored,
        setItem: (_key: string, value: string) => {
          stored = value;
        },
      },
    });
    expect(getLastEpisodeId()).toBeNull();
    recordLastEpisode("ep004");
    expect(getLastEpisodeId()).toBe("ep004");
  });

  it("keeps the page usable when browser storage is unavailable", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("storage unavailable");
        },
        setItem: () => {
          throw new Error("storage unavailable");
        },
      },
    });
    expect(getLastEpisodeId()).toBeNull();
    expect(() => recordLastEpisode("ep004")).not.toThrow();
  });
});
