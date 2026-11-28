import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PollAdmin } from "@/components/poll-admin";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));
const poll = {
  id: "1",
  slug: "ep005-spot-bugs",
  episodeNumber: 5,
  title: "Spot the Bugs",
  question: "Find the bugs",
  options: [
    { id: "line-1", label: "First line", description: "First" },
    { id: "line-2", label: "Second line", description: "Second" },
  ],
  status: "draft" as const,
  resultsRevealed: false,
  allowMultiple: true,
  correctOptionIds: ["line-2"],
  windowMinutes: 20,
};
const response = (body: object) => ({ ok: true, json: async () => body }) as Response;
async function flush() {
  await act(async () => {
    await Promise.resolve();
  });
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("multi-select host editor", () => {
  it("retains multiple selection, correct answers and custom option ids on update", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response({ polls: [{ poll, total: 0 }] }))
      .mockResolvedValueOnce(response({ poll }))
      .mockResolvedValue(response({ polls: [{ poll, total: 0 }] }));
    vi.stubGlobal("fetch", fetch);
    render(<PollAdmin />);
    await flush();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByLabelText("Voting window (minutes)")).toHaveValue(20);
    expect(screen.getByRole("checkbox", { name: "Allow multiple answers" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Second line" })).toBeChecked();
    fireEvent.change(screen.getByLabelText("Poll title"), { target: { value: "New title" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await flush();
    expect(JSON.parse(fetch.mock.calls[1]![1].body)).toMatchObject({
      operation: "update",
      slug: poll.slug,
      newSlug: poll.slug,
      title: "New title",
      options: poll.options,
      allowMultiple: true,
      correctOptionIds: ["line-2"],
      windowMinutes: 20,
    });
  });

  it("creates a multi-select draft with chosen correct answers", async () => {
    const fetch = vi.fn().mockResolvedValue(response({ polls: [] }));
    vi.stubGlobal("fetch", fetch);
    render(<PollAdmin />);
    await flush();
    fireEvent.change(screen.getByLabelText("Poll title"), { target: { value: "Bugs" } });
    fireEvent.change(screen.getByLabelText("URL slug"), { target: { value: "ep005-bugs" } });
    fireEvent.change(screen.getByLabelText("Question"), { target: { value: "Which lines?" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Allow multiple answers" }));
    fireEvent.change(screen.getByLabelText(/Answer choices/), {
      target: { value: "x | First | One\ny | Second | Two" },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: "Second" }));
    fireEvent.click(screen.getByRole("button", { name: "Create draft" }));
    await flush();
    expect(JSON.parse(fetch.mock.calls[1]![1].body)).toMatchObject({
      operation: "create",
      slug: "ep005-bugs",
      allowMultiple: true,
      correctOptionIds: ["y"],
      windowMinutes: 15,
      options: [
        { id: "x", label: "First", description: "One" },
        { id: "y", label: "Second", description: "Two" },
      ],
    });
  });

  it("duplicates with the original multi-select fields and restores them in the editor", async () => {
    const copy = { ...poll, id: "2", slug: "ep005-bugs-copy" };
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response({ polls: [{ poll, total: 3 }] }))
      .mockResolvedValueOnce(response({ poll: copy }))
      .mockResolvedValue(
        response({
          polls: [
            { poll, total: 3 },
            { poll: copy, total: 0 },
          ],
        }),
      );
    vi.stubGlobal("fetch", fetch);
    render(<PollAdmin />);
    await flush();
    expect(screen.getByText("3 voters")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Duplicate" }));
    await flush();
    expect(JSON.parse(fetch.mock.calls[1]![1].body)).toEqual({
      operation: "duplicate",
      slug: poll.slug,
      allowMultiple: true,
      correctOptionIds: ["line-2"],
    });
    expect(screen.getByLabelText("URL slug")).toHaveValue(copy.slug);
    expect(screen.getByRole("checkbox", { name: "Second line" })).toBeChecked();
  });

  it("does not silently discard correct answers when a choice id is edited", async () => {
    const fetch = vi.fn().mockResolvedValue(response({ polls: [{ poll, total: 0 }] }));
    vi.stubGlobal("fetch", fetch);
    render(<PollAdmin />);
    await flush();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByLabelText(/Answer choices/), {
      target: { value: "line-1 | First line | First\nnew-id | Second line | Second" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await flush();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("Update the correct answers.");
    expect(screen.getByRole("checkbox", { name: "Missing choice: line-2" })).toBeChecked();
  });

  it("leaves legacy draft payloads and vote labels unchanged", async () => {
    const single = { ...poll, allowMultiple: undefined, correctOptionIds: undefined };
    const fetch = vi.fn().mockResolvedValue(response({ polls: [{ poll: single, total: 1 }] }));
    vi.stubGlobal("fetch", fetch);
    render(<PollAdmin />);
    await flush();
    expect(screen.getByText("1 vote")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Poll title"), { target: { value: "Single" } });
    fireEvent.change(screen.getByLabelText("URL slug"), { target: { value: "single" } });
    fireEvent.change(screen.getByLabelText("Question"), { target: { value: "Choose one" } });
    fireEvent.change(screen.getByLabelText(/Answer choices/), {
      target: { value: "One | First\nTwo | Second" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create draft" }));
    await flush();
    const payload = JSON.parse(fetch.mock.calls[1]![1].body);
    expect(payload).not.toHaveProperty("allowMultiple");
    expect(payload).not.toHaveProperty("correctOptionIds");
    expect(payload.options.map((option: { id: string }) => option.id)).toEqual(["a", "b"]);
  });

  it("opens a multi-select poll using the server timed-window operation", async () => {
    const fetch = vi.fn().mockResolvedValue(response({ polls: [{ poll, total: 0 }] }));
    vi.stubGlobal("fetch", fetch);
    render(<PollAdmin />);
    await flush();
    fireEvent.click(screen.getByRole("button", { name: "Open poll" }));
    await flush();
    expect(JSON.parse(fetch.mock.calls[1]![1].body)).toEqual({
      operation: "open-window",
      slug: poll.slug,
    });
  });

  it("shows the actionable missing-PIN message on sign-in", async () => {
    const error = "Host PIN is not configured. Set HOST_ADMIN_PIN in Lovable Cloud → Secrets.";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({ error }),
      }),
    );
    render(<PollAdmin />);
    await flush();
    expect(screen.getByText(error)).toBeTruthy();
    expect(screen.getByLabelText("Host PIN")).toHaveAttribute("pattern", "[0-9]{4,}");
  });
});
