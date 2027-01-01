import { LineCapStyle, PDFDocument, PDFName, PDFString, rgb, type PDFPage } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import fontData from '@/assets/deck-fonts.json';
import imageData from '@/assets/deck-pdf-images.json';
import { buildDeck, SLIDE_HEIGHT, SLIDE_WIDTH, type Ink } from './deck-model';
import type { Episode } from '@/content/types';
import designTokens from '@/styles.css?raw';
import type { DeckTheme } from './pdf';

/** Read the very same canonical design tokens used by SVG, without a second palette. */
function colorFor(ink: Ink, theme: DeckTheme) {
  const scope = designTokens.match(theme === 'dark' ? /\.dark\s*\{([^}]*)\}/ : /:root\s*\{([^}]*)\}/)?.[1];
  const match = scope?.match(new RegExp(`--deck-${ink}:\\s*rgb\\((\\d+) (\\d+) (\\d+)\\)`));
  if (!match) throw new Error('Missing presentation color token');
  return rgb(Number(match[1]) / 255, Number(match[2]) / 255, Number(match[3]) / 255);
}
const bytes = (value: string) => Uint8Array.from(atob(value), c => c.charCodeAt(0));

export async function generateDeckPdf(ep: Episode, theme: DeckTheme = 'light'): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(`CodeShift EP${String(ep.number).padStart(3, '0')} — ${ep.title}`);
  doc.setAuthor('CodeShift');
  const fonts = {
    title: await doc.embedFont(bytes(fontData.title), { subset: true }),
    body: await doc.embedFont(bytes(fontData.body), { subset: true }),
    mono: await doc.embedFont(bytes(fontData.mono), { subset: true }),
  };
  const images = new Map<string, Awaited<ReturnType<typeof doc.embedPng>>>();
  const addLink = (page: PDFPage, x: number, y: number, w: number, h: number, url: string) => {
    const annotation = doc.context.register(doc.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [x, SLIDE_HEIGHT - y - h, x + w, SLIDE_HEIGHT - y], Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) } }));
    const existing = page.node.Annots();
    if (existing) existing.push(annotation); else page.node.set(PDFName.of('Annots'), doc.context.obj([annotation]));
  };
  for (const slide of buildDeck(ep)) {
    const page = doc.addPage([SLIDE_WIDTH, SLIDE_HEIGHT]);
    for (const node of slide.nodes) {
      // Build steps that a later step replaces are not part of the finished slide.
      if (node.until !== undefined) continue;
      if (node.kind === 'link') { addLink(page, node.x, node.y, node.width, node.height, node.url); continue; }
      if (node.kind === 'image') {
        let image = images.get(node.src);
        if (!image) {
          const encoded = (imageData as Record<string, string>)[node.src];
           // JPEG streams embed directly: avoid decoding/recompressing megapixel PNGs
           // during each request, which can exhaust the hosted CPU budget.
           if (encoded) image = await doc.embedJpg(bytes(encoded));
          else {
            // Only repository-authored asset destinations, never a caller-provided URL.
            const response = await fetch(new URL(node.src, 'https://codeshift-podcast.lovable.app'), { signal: AbortSignal.timeout(10_000) });
            if (!response.ok) throw new Error('Episode artwork unavailable');
            const data = await response.arrayBuffer();
            image = response.headers.get('content-type')?.includes('jpeg') ? await doc.embedJpg(data) : await doc.embedPng(data);
          }
          images.set(node.src, image);
        }
        const ratio = Math.min(node.width / image.width, node.height / image.height);
        const w = image.width * ratio, h = image.height * ratio;
        page.drawImage(image, { x: node.x + (node.width - w) / 2, y: SLIDE_HEIGHT - node.y - (node.height + h) / 2, width: w, height: h });
        continue;
      }
      if (node.kind === 'path') {
        // Same path data as the SVG; pdf-lib flips the y-axis around the page's top edge.
        page.drawSvgPath(node.d, {
          x: node.tx ?? 0, y: SLIDE_HEIGHT - (node.ty ?? 0),
          ...(node.scale ? { scale: node.scale } : {}),
          ...(node.fill ? { color: colorFor(node.fill, theme) } : {}),
          ...(node.stroke ? { borderColor: colorFor(node.stroke, theme), borderWidth: node.strokeWidth ?? 2 } : {}),
          ...(node.dash ? { borderDashArray: node.dash } : {}),
          ...(node.round ? { borderLineCap: LineCapStyle.Round } : {}),
          ...(node.opacity !== undefined ? { opacity: node.opacity, borderOpacity: node.opacity } : {}),
        });
        continue;
      }
      const color = colorFor(node.ink, theme);
      if (node.kind === 'rect') page.drawRectangle({ x: node.x, y: SLIDE_HEIGHT - node.y - node.height, width: node.width, height: node.height, color });
      else node.lines.forEach((line, i) => page.drawText(line, { x: node.x, y: SLIDE_HEIGHT - node.y - node.size * .8 - i * node.size * 1.3, size: node.size, font: fonts[node.font], color }));
    }
  }
  return doc.save();
}