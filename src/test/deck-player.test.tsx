import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { EP003 } from "@/content/ep003";
import { DeckPlayer } from "@/components/deck/deck-player";

const navigate = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigate,
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}));
vi.mock("@/components/deck/download-pdf", () => ({
  DownloadPdfButton: () => <button>Download PDF</button>,
}));
vi.mock("@/components/episode-live-poll-panel", () => ({
  EpisodeLivePollPanel: () => <div data-testid="live-poll-panel" />,
}));

describe("shared presentation interactions", () => {
  beforeEach(() => navigate.mockClear());
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const expectSlide = (slide: string) =>
    expect(navigate).toHaveBeenLastCalledWith({
      to: "/episodes/$slug/slides",
      params: { slug: "ep003" },
      search: { slide },
      resetScroll: false,
    });

  it("bounds buttons and synchronizes slide count and progress with the URL", () => {
    const view = render(<DeckPlayer ep={EP003} />);
    const stage = view.container.querySelector(".presentation-stage")!;
    expect(screen.getByRole("button", { name: "Previous slide" })).toBeDisabled();
    expect(screen.getByRole("progressbar", { name: "Presentation progress" })).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    expect(screen.getByRole("slider")).toHaveAccessibleName(/Slide navigator:/);
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expectSlide("journey");
    stage.scrollTop = 300;
    view.rerender(<DeckPlayer ep={EP003} slideId="references" />);
    expect(stage.scrollTop).toBe(0);
    expect(screen.getByText("Slide 17 / 17")).toBeInTheDocument();
    expect(screen.getByRole("slider")).toHaveValue("17");
    expect(screen.getByRole("button", { name: "Next slide" })).toBeDisabled();
    fireEvent.change(screen.getByRole("slider"), { target: { value: "7" } });
    expectSlide("engineering-layers");
  });

  it("supports keyboard navigation without hijacking inputs or clickable content", () => {
    render(<DeckPlayer ep={EP003} slideId="journey" />);
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expectSlide("live-poll");
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expectSlide("cover");
    fireEvent.keyDown(window, { key: "End" });
    expectSlide("references");
    fireEvent.keyDown(window, { key: "Home" });
    expectSlide("cover");
    navigate.mockClear();
    fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" });
    fireEvent.keyDown(screen.getByRole("button", { name: "Next slide" }), { key: " " });
    fireEvent.keyDown(window, { key: "ArrowRight", repeat: true });
    expect(navigate).not.toHaveBeenCalled();
  });

  it("searches contents, navigates to a slide, and restores focus when closed", () => {
    render(<DeckPlayer ep={EP003} slideId="engineering-layers" />);
    const contentsButton = screen.getByRole("button", { name: "Contents" });
    fireEvent.click(contentsButton);
    const search = screen.getByRole("textbox", { name: "Search slide titles" });
    expect(document.activeElement).toBe(search);
    expect(screen.getByRole("dialog", { name: "Presentation contents" })).toBeInTheDocument();
    fireEvent.change(search, { target: { value: "Harness Engineering" } });
    fireEvent.keyDown(search, { key: "ArrowRight" });
    expect(navigate).not.toHaveBeenCalled();
    const slideButton = screen.getByRole("button", { name: /07.*Prompt \+ Context \+ Harness/ });
    expect(slideButton).toHaveAttribute("aria-current", "page");
    fireEvent.change(search, { target: { value: "Vague Ask" } });
    fireEvent.click(screen.getByRole("button", { name: /Turn a Vague Ask/ }));
    expectSlide("task-definition");
    expect(screen.queryByRole("dialog", { name: "Presentation contents" })).not.toBeInTheDocument();
    expect(document.activeElement).toBe(contentsButton);
    fireEvent.click(contentsButton);
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Presentation contents" })).not.toBeInTheDocument();
    expect(document.activeElement).toBe(contentsButton);
  });

  it("mounts one live poll panel in the active reading layout", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    render(<DeckPlayer ep={EP003} slideId="live-poll" />);

    expect(screen.getAllByTestId("live-poll-panel")).toHaveLength(1);
  });

  it("allows switching between slide and reading views without duplicating poll panels", () => {
    const view = render(<DeckPlayer ep={EP003} slideId="live-poll" />);
    const shell = view.container.querySelector(".presentation-shell");
    expect(shell).toHaveAttribute("data-reading", "false");
    fireEvent.click(screen.getByRole("button", { name: "Reading view" }));
    expect(shell).toHaveAttribute("data-reading", "true");
    expect(screen.getAllByTestId("live-poll-panel")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Slide view" }));
    expect(shell).toHaveAttribute("data-reading", "false");
    expect(screen.getAllByTestId("live-poll-panel")).toHaveLength(1);
  });

  it("supports native fullscreen and restores the controls on exit", async () => {
    render(<DeckPlayer ep={EP003} />);
    const root = document.querySelector(".presentation-shell")!;
    const request = vi.fn(async () => {
      Object.defineProperty(document, "fullscreenElement", { configurable: true, value: root });
      document.dispatchEvent(new Event("fullscreenchange"));
    });
    const exit = vi.fn(async () => {
      Object.defineProperty(document, "fullscreenElement", { configurable: true, value: null });
      document.dispatchEvent(new Event("fullscreenchange"));
    });
    Object.defineProperty(root, "requestFullscreen", { configurable: true, value: request });
    Object.defineProperty(document, "exitFullscreen", { configurable: true, value: exit });
    fireEvent.click(screen.getByRole("button", { name: "Fullscreen" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Exit fullscreen" })).toBeInTheDocument(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Exit fullscreen" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Fullscreen" })).toBeInTheDocument(),
    );
    expect(request).toHaveBeenCalledOnce();
    expect(exit).toHaveBeenCalledOnce();
  });

  it("falls back to immersive mode if native fullscreen is denied", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<DeckPlayer ep={EP003} />);
    const root = document.querySelector(".presentation-shell")!;
    Object.defineProperty(root, "requestFullscreen", {
      configurable: true,
      value: vi.fn().mockRejectedValue(new Error("Fullscreen denied")),
    });
    fireEvent.click(screen.getByRole("button", { name: "Fullscreen" }));
    await waitFor(() => expect(document.body.style.overflow).toBe("hidden"));
    expect(root).toHaveClass("presentation-immersive");
    expect(warning).toHaveBeenCalledOnce();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(root).not.toHaveClass("presentation-immersive");
    expect(document.body.style.overflow).toBe("");
  });
});
