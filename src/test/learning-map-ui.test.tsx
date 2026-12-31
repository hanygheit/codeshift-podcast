import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LearningMap } from "@/components/learning-map";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a href="/episodes">{children}</a>,
}));

describe("learning map filters", () => {
  it("keeps path numbers stable and offers a reset when results remain", () => {
    render(<LearningMap />);
    const heading = screen.getByRole("heading", { name: "Secure Engineering" });
    const path = heading.closest("article")!;
    const originalLabel = within(path).getByText(/Learning path \d+/).textContent;
    expect(originalLabel).not.toBe("Learning path 01");

    fireEvent.change(screen.getByLabelText("Learning track"), { target: { value: "security" } });
    expect(within(screen.getByRole("article")).getByText(originalLabel!)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/Showing \d+ of \d+ free resources/);

    fireEvent.click(screen.getByRole("button", { name: "Reset learning map" }));
    expect(screen.getByLabelText("Learning track")).toHaveValue("all");
    expect(screen.getAllByRole("article").length).toBeGreaterThan(1);
  });

  it("announces an empty search and resets it", () => {
    render(<LearningMap />);
    const search = screen.getByLabelText("Search the learning map");
    fireEvent.change(search, { target: { value: "zz-no-such-resource-zz" } });
    expect(screen.getByRole("status")).toHaveTextContent("Showing 0 of");
    expect(screen.getByText("No free resources match this view")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset learning map" }));
    expect(search).toHaveValue("");
    expect(screen.queryByText("No free resources match this view")).not.toBeInTheDocument();
  });
});
