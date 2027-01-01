import { existsSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Ep010Challenge } from "@/components/ep010-challenge";
import {
  EP010_WEEK_1,
  EP010_WEEK_2,
  EP010_STARTER_PROMPT,
  EP010_COMMENT_TEMPLATE,
} from "@/content/ep010-challenge";

describe("EP010 challenge", () => {
  const values = new Map<string, string>();
  beforeEach(() => {
    values.clear();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
      },
    });
  });

  it("gives every day and week a task with working links, and downloads that exist", () => {
    const { container } = render(<Ep010Challenge />);
    expect(EP010_WEEK_1).toHaveLength(6);
    expect(EP010_WEEK_2).toHaveLength(3);
    const hrefs = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href")!);
    for (const step of [...EP010_WEEK_1, ...EP010_WEEK_2]) {
      if (step.id !== "days-6-7") expect(step.links.length, step.id).toBeGreaterThanOrEqual(3);
      for (const link of step.links) expect(hrefs).toContain(link.url);
    }
    const files = hrefs.filter((href) => href.startsWith("/ep010/"));
    expect(files).toHaveLength(3);
    for (const file of files) expect(existsSync(`public${file}`), file).toBe(true);
  });

  it("keeps checklist progress in the browser after a reload", () => {
    const first = render(<Ep010Challenge />);
    fireEvent.click(screen.getByLabelText("Day 1 · C# and OOP"));
    first.unmount();
    render(<Ep010Challenge />);
    expect(screen.getByLabelText("Day 1 · C# and OOP")).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Reset progress" }));
    expect(screen.getByLabelText("Day 1 · C# and OOP")).not.toBeChecked();
  });

  it("copies the starter prompt and the comment template", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<Ep010Challenge />);
    fireEvent.click(screen.getByRole("button", { name: "Copy prompt" }));
    expect(await screen.findByText("Prompt copied.")).toBeInTheDocument();
    expect(writeText).toHaveBeenLastCalledWith(EP010_STARTER_PROMPT);
    fireEvent.click(screen.getByRole("button", { name: "Copy comment template" }));
    expect(await screen.findByText("Comment template copied.")).toBeInTheDocument();
    expect(writeText).toHaveBeenLastCalledWith(EP010_COMMENT_TEMPLATE);
  });
});
