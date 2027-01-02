import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PresenterView } from "@/components/deck/presenter-view";
import { EP010 } from "@/content/ep010";
import { parseHostNotes } from "@/lib/host-notes";

const SAMPLE = `# Cue sheet
## 01 Segment (4 min)
### cover · 0:00 · 0.5 min
- **Hany:** Welcome to **CodeShift**.
Plain cue with \\[a placeholder\\].
| a | table |
### nine-episodes · 0:30 · 2.5 min
1. First group
## After the show
Not a cue.
`;

describe("private host notes", () => {
  const values = new Map<string, string>();
  beforeEach(() => {
    values.clear();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
        removeItem: (key: string) => values.delete(key),
      },
    });
  });

  it("reads one block per slide and ignores everything else", () => {
    expect(parseHostNotes(SAMPLE)).toEqual({
      cover: {
        start: "0:00",
        minutes: 0.5,
        lines: [
          { label: "Hany", text: "Welcome to CodeShift." },
          { text: "Plain cue with [a placeholder]." },
        ],
      },
      "nine-episodes": { start: "0:30", minutes: 2.5, lines: [{ text: "First group" }] },
    });
  });

  it("shows notes only after the host picks a file, and can remove them", async () => {
    render(<PresenterView ep={EP010} slideId="cover" />);
    expect(screen.queryByText("Welcome to CodeShift.")).toBeNull();
    const file = new File([SAMPLE], "notes.md", { type: "text/markdown" });
    Object.defineProperty(file, "text", { value: () => Promise.resolve(SAMPLE) });
    fireEvent.change(screen.getByLabelText(/Host notes/), { target: { files: [file] } });
    expect(await screen.findByText("Welcome to CodeShift.")).toBeInTheDocument();
    expect(screen.getByText(/Start 0:00 · 0.5 min/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove notes" }));
    expect(screen.queryByText("Welcome to CodeShift.")).toBeNull();
    expect(values.size).toBe(0);
  });
});
