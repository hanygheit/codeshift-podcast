// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
vi.mock("@/styles.css?raw", async () => {
  const { readFileSync } = await import("node:fs");
  return { default: readFileSync("src/styles.css", "utf8") };
});
import { decodePDFRawStream, PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream, PDFString } from "pdf-lib";
import { EPISODES } from "@/content/episodes";
import { buildDeck } from "@/lib/deck-model";
import { generateDeckPdf } from "@/lib/deck-pdf.server";
import { EP003 } from "@/content/ep003";
import qr from "@/assets/ep003-qr.json";
import pollQr from "@/assets/live-poll-qr.json";
import css from "@/styles.css?raw";

describe("real backend PDF output", () => {
  it("renders the selected SVG palette in PDF without changing geometry, links or artwork", async () => {
    const docs = await Promise.all(["light", "dark"].map(async (theme) =>
      PDFDocument.load(await generateDeckPdf(EP003, theme as "light" | "dark"))));
    const streams = docs.map((doc) => {
      const contents = doc.getPages()[0]!.node.Contents() as PDFArray;
      return new TextDecoder().decode(decodePDFRawStream(contents.lookup(0, PDFRawStream)).decode());
    });
    for (const [i, scope] of [":root", ".dark"].entries()) {
      const block = css.match(new RegExp(`${scope === ".dark" ? "\\.dark" : scope}\\s*\\{([^}]*)\\}`))![1]!;
      const rgb = block.match(/--deck-background:\s*rgb\((\d+) (\d+) (\d+)\)/)!.slice(1).map(Number);
      expect(streams[i]).toContain(`${rgb.map((v) => v / 255).join(" ")} rg`);
    }
    expect(streams[0]).not.toEqual(streams[1]);
    for (const doc of docs) {
      expect(doc.getPageCount()).toBe(buildDeck(EP003).length);
      expect(doc.getPages()[0]!.getSize()).toEqual({ width: 1920, height: 1080 });
      expect(doc.getPages()[0]!.node.Annots()?.size()).toBe(buildDeck(EP003)[0]!.nodes.filter((n) => n.kind === "link").length);
      expect(doc.getPages()[0]!.node.Resources()?.lookup(PDFName.of("XObject"), PDFDict)?.keys().length).toBeGreaterThan(0);
    }
  }, 30_000);

  it("keeps both vector QR codes dark on white with four quiet modules", () => {
    for (const data of [qr, pollQr]) {
      expect(data.rows.slice(0, 4).every((row) => !row.includes("1"))).toBe(true);
      expect(data.rows.slice(-4).every((row) => !row.includes("1"))).toBe(true);
      expect(data.rows.every((row) => row.slice(0, 4) === "0000" && row.slice(-4) === "0000")).toBe(true);
    }
    const slides = buildDeck(EP003);
    for (const [slideId, data] of [["cover", qr], ["live-poll", pollQr]] as const) {
      const nodes = slides.find((slide) => slide.id === slideId)!.nodes;
      expect(nodes.filter((n) => n.kind === "rect" && n.ink === "qr-background")).toHaveLength(1);
      expect(nodes.filter((n) => n.kind === "rect" && n.ink === "qr-foreground")).toHaveLength(
        data.rows.join("").split("1").length - 1,
      );
    }
    for (const scope of [":root", "\\.dark"]) {
      const block = css.match(new RegExp(`${scope}\\s*\\{([^}]*)\\}`))![1];
      expect(block).toContain("--deck-qr-background: rgb(255 255 255)");
      expect(block).toContain("--deck-qr-foreground: rgb(0 0 0)");
    }
  });
  for (const ep of EPISODES)
    it(`exports exactly one vector page per slide for ${ep.id}`, async () => {
      const bytes = await generateDeckPdf(ep);
      expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
      const document = await PDFDocument.load(bytes);
      const slides = buildDeck(ep);
      expect(document.getPageCount()).toBe(slides.length);
      document.getPages().forEach((page, i) => {
        expect(page.getSize()).toEqual({ width: 1920, height: 1080 });
        expect(page.node.Annots()?.size() ?? 0).toBe(
          slides[i]?.nodes.filter((n) => n.kind === "link").length,
        );
        const annotations = page.node.Annots();
        const urls = annotations
          ? Array.from({ length: annotations.size() }, (_, n) =>
              annotations
                .lookup(n, PDFDict)
                .lookup(PDFName.of("A"), PDFDict)
                .lookup(PDFName.of("URI"), PDFString)
                .decodeText(),
            )
          : [];
        expect(urls).toEqual(slides[i]?.nodes.filter((n) => n.kind === "link").map((n) => n.url));
      });
    }, 30_000);
});
