import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EP003 } from "@/content/ep003";
import { DownloadPdfButton } from "@/components/deck/download-pdf";
import { pdfCacheKey } from "@/lib/pdf";

const deliverFile = vi.hoisted(() => vi.fn());
vi.mock("@/lib/download", () => ({ deliverFile }));

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("themed PDF downloads", () => {
  it("isolates cache keys by theme", () => {
    expect(pdfCacheKey(EP003, "light")).not.toBe(pdfCacheKey(EP003, "dark"));
  });

  it("does not reuse a prepared PDF after the theme changes", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const fetchPdf = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => new Blob(["pdf"], { type: "application/pdf" }),
    });
    vi.stubGlobal("fetch", fetchPdf);
    render(<DownloadPdfButton ep={EP003} />);
    fireEvent.click(screen.getByRole("button"));
    await screen.findAllByText("Save PDF");
    expect(fetchPdf.mock.calls[0]![0]).toContain("theme=light");
    await act(async () => document.documentElement.classList.add("dark"));
    await screen.findAllByText("Download PDF");
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(fetchPdf).toHaveBeenCalledTimes(2));
    expect(fetchPdf.mock.calls[1]![0]).toContain("theme=dark");
    await screen.findAllByText("Save PDF");
    fireEvent.click(screen.getByRole("button"));
    expect(deliverFile).toHaveBeenCalledTimes(1);
  });

  it("discards an in-flight PDF from the previous theme", async () => {
    let finish!: (value: { ok: boolean; blob: () => Promise<Blob> }) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finish = resolve;
          }),
      ),
    );
    render(<DownloadPdfButton ep={EP003} />);
    fireEvent.click(screen.getByRole("button"));
    await act(async () => document.documentElement.classList.add("dark"));
    await screen.findAllByText("Download PDF");
    finish({ ok: true, blob: async () => new Blob(["pdf"], { type: "application/pdf" }) });
    await waitFor(() => expect(screen.queryByText("Generating PDF…")).not.toBeInTheDocument());
    expect(deliverFile).not.toHaveBeenCalled();
    await act(async () => document.documentElement.classList.remove("dark"));
    await screen.findAllByText("Download PDF");
  });
});
