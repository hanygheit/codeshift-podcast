/** Private host cues: a Markdown file the host picks in the presenter window. Never bundled or uploaded. */
export interface HostNote {
  start: string;
  minutes: number;
  lines: { label?: string; text: string }[];
}

const HEADING = /^#{2,4}\s+([a-z0-9-]+)\s+·\s+(\d+:\d{2})\s+·\s+([\d.]+)\s*min\b/;

/** One block per slide: `### slide-id · 0:30 · 2.5 min`, then lines such as `- **Hany:** text`. */
export function parseHostNotes(markdown: string): Record<string, HostNote> {
  const notes: Record<string, HostNote> = {};
  let current: HostNote | undefined;
  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = HEADING.exec(line);
    if (heading) {
      current = { start: heading[2]!, minutes: Number(heading[3]), lines: [] };
      notes[heading[1]!] = current;
    } else if (/^#{1,4}\s/.test(line)) current = undefined;
    else if (current && line && !line.startsWith("|") && !/^-{3,}$/.test(line)) {
      const value = line
        .replace(/^(?:[-*]|\d+\.)\s+(?:\[[ x]\]\s+)?/, "")
        .replace(/\\([[\]])/g, "$1");
      const label = /^\*\*(.+?):?\*\*:?\s*(.*)$/.exec(value);
      const clean = (text: string) => text.replace(/\*\*/g, "");
      current.lines.push(
        label?.[2] ? { label: clean(label[1]!), text: clean(label[2]) } : { text: clean(value) },
      );
    }
  }
  return notes;
}
