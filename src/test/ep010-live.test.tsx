import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { EP010 } from "@/content/ep010";
import { DeckPlayer } from "@/components/deck/deck-player";
import { buildDeck, SlideFrame } from "@/components/deck/deck-slides";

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
    render(<DeckPlayer ep={EP010} slideId="factory-reuse" />);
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
      search: { slide: "fde-customer" },
      resetScroll: false,
    });
    fireEvent.click(live);
    expect(store.getItem("codeshift:live:ep010")).toBe("0");
  });

  it("provides a visible presenter-window link for EP010", () => {
    render(<DeckPlayer ep={EP010} slideId="playbook-loop" />);
    expect(screen.getByRole("link", { name: "Presenter" })).toHaveAttribute("target", "_blank");
  });

  it("opens a supplied picture over the slide and closes it again", () => {
    const { container } = render(<DeckPlayer ep={EP010} slideId="updates-2026" />);
    const picture = container.querySelector('a[href$="/ep010/2026-timeline.webp"]')!;
    fireEvent.click(picture, { detail: 1 });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Download original" })).toHaveAttribute(
      "href",
      "/ep010/2026-timeline.webp",
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("replaces the opening question when its answer arrives, and animates only in the player", () => {
    const { container } = render(<DeckPlayer ep={EP010} slideId="stage-plan" />);
    const shown = (text: string) =>
      [...container.querySelectorAll("svg.deck-slide text")].some((node) =>
        node.textContent?.includes(text),
      );
    expect(shown("On a list?")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Live mode" }));
    expect(shown("On a list?")).toBe(true);
    expect(shown("It is on my shortlist.")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(shown("On a list?")).toBe(false);
    expect(shown("It is on my shortlist.")).toBe(true);
    expect(container.querySelector(".deck-enter")).not.toBeNull();

    const slides = buildDeck(EP010);
    const index = slides.findIndex((slide) => slide.id === "stage-plan");
    const still = render(
      <SlideFrame ep={EP010} slide={slides[index]!} index={index} total={slides.length} />,
    );
    expect(still.container.querySelector(".deck-enter, .deck-draw, .deck-flow")).toBeNull();
  });
});
