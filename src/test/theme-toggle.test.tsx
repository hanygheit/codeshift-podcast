import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThemeToggle } from "@/components/site";

describe("theme toggle", () => {
  afterEach(() => {
    cleanup();
    document.documentElement.classList.remove("dark");
    vi.unstubAllGlobals();
  });

  it("announces the destination and follows the selected site theme", async () => {
    const setItem = vi.fn();
    vi.stubGlobal("localStorage", { setItem });
    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Switch to light theme" })).toBeVisible(),
    );
    expect(setItem).toHaveBeenLastCalledWith("codeshift-theme", "dark");
    fireEvent.click(screen.getByRole("button", { name: "Switch to light theme" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Switch to dark theme" })).toBeVisible(),
    );
    expect(setItem).toHaveBeenLastCalledWith("codeshift-theme", "light");
  });
});
