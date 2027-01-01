import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { EP010 } from "@/content/ep010";
import { DeckPlayer } from "@/components/deck/deck-player";
import { PresenterView } from "@/components/deck/presenter-view";

const navigate = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigate,
  Link: ({
    children,
    target,
    rel,
    title,
  }: {
    children: ReactNode;
    target?: string;
    rel?: string;
    title?: string;
  }) => (
    <a href="#" target={target} rel={rel} title={title}>
      {children}
    </a>
  ),
}));
vi.mock("@/components/deck/download-pdf", () => ({
  DownloadPdfButton: () => <button>Download PDF</button>,
}));
vi.mock("@/components/episode-live-poll-panel", () => ({
  EpisodeLivePollPanel: () => <div />,
}));

const values = new Map<string, string>();
const store = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => values.set(key, value),
};

describe("EP010 live slide progression", () => {
  beforeEach(() => {
    navigate.mockClear();
    values.clear();
    Object.defineProperty(window, "sessionStorage", { configurable: true, value: store });
  });

  it("steps forward and backward before URL navigation and persists only the session mode", () => {
    render(<DeckPlayer ep={EP010} slideId="time-capsule" />);
    const live = screen.getByRole("button", { name: "Live mode" });
    expect(live).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(live);
    expect(live).toHaveAttribute("aria-pressed", "true");
    expect(store.getItem("codeshift:live:ep010")).toBe("1");

    const next = screen.getByRole("button", { name: "Next slide" });
    const previous = screen.getByRole("button", { name: "Previous slide" });
    fireEvent.click(next);
    expect(live).toHaveTextContent("Live 2/3");
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(next);
    expect(live).toHaveTextContent("Live 3/3");
    fireEvent.click(previous);
    expect(live).toHaveTextContent("Live 2/3");
    expect(navigate).not.toHaveBeenCalled();

    fireEvent.click(next);
    fireEvent.click(next);
    expect(navigate).toHaveBeenLastCalledWith({
      to: "/episodes/$slug/slides",
      params: { slug: "ep010" },
      search: { slide: "nine-episodes" },
      resetScroll: false,
    });
    fireEvent.click(live);
    expect(store.getItem("codeshift:live:ep010")).toBe("0");
  });

  it("provides a visible presenter-window link for EP010", () => {
    render(<DeckPlayer ep={EP010} slideId="timeline-2026" />);
    expect(screen.getByRole("link", { name: "Presenter" })).toHaveAttribute("target", "_blank");
  });

  it("omits generic presenter note sections when there is no slide-specific cue", () => {
    render(<PresenterView ep={EP010} slideId="timeline-2026" />);
    expect(screen.queryByRole("heading", { name: "Discussion" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Expected interaction" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Transition" })).not.toBeInTheDocument();
  });
});
