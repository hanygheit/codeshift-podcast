import { useRef, useState, useSyncExternalStore } from 'react';
import { FileDown, Loader2, RotateCcw } from 'lucide-react';
import type { Episode } from '@/content/types';
import { contentVersion, pdfCacheKey, pdfFilename } from '@/lib/pdf';
import { deliverFile } from '@/lib/download';
import { Button } from '@/components/ui/button';
import { currentTheme, subscribeToTheme } from '@/lib/theme';

type DownloadState = { key: string; status: 'loading' | 'ready' | 'error'; blob?: Blob; error?: string };

export function DownloadPdfButton({ ep, className }: { ep: Episode; className?: string }) {
  const theme = useSyncExternalStore(subscribeToTheme, currentTheme, () => 'light' as const);
  const key = pdfCacheKey(ep, theme);
  const [download, setDownload] = useState<DownloadState | null>(null);
  const sequence = useRef(0);
  const activeKey = useRef(key);
  activeKey.current = key;
  const state = download?.key === key ? download.status : 'idle';
  const run = async () => {
    if (currentTheme() !== theme) return;
    if (state === 'loading') return;
    if (state === 'ready' && download?.blob) { void deliverFile(download.blob, pdfFilename(ep)); return; }
    const requestId = ++sequence.current;
    setDownload({ key, status: 'loading' });
    try {
       const res = await fetch(`/api/public/pdf/${ep.slug}?v=${contentVersion(ep)}&theme=${theme}`, { signal: AbortSignal.timeout(60_000) });
      if (!res.ok) { const body = await res.json().catch(() => ({})); throw new Error(body.error ?? 'PDF generation failed. Please retry.'); }
      const blob = await res.blob();
      if (blob.type !== 'application/pdf' || blob.size === 0) throw new Error('The PDF could not be downloaded. Please retry.');
      if (requestId !== sequence.current) return;
      if (currentTheme() !== theme || activeKey.current !== key) { setDownload(null); return; }
      if (matchMedia('(pointer: coarse)').matches) setDownload({ key, status: 'ready', blob });
      else { await deliverFile(blob, pdfFilename(ep)); if (requestId === sequence.current) setDownload(null); }
    } catch (e) {
      if (requestId === sequence.current)
        setDownload(currentTheme() === theme && activeKey.current === key ? { key, status: 'error', error: e instanceof Error ? e.message : 'PDF generation failed.' } : null);
    }
  };
  return <span className="relative inline-flex flex-col items-end">
    <Button variant="outline" onClick={run} disabled={state === 'loading'} className={className} aria-live="polite" title="Download the complete presentation as a PDF">
      {state === 'loading' ? <Loader2 className="animate-spin" /> : state === 'error' ? <RotateCcw /> : <FileDown />}
      <span className="hidden md:inline">{state === 'loading' ? 'Generating PDF…' : state === 'error' ? 'Retry PDF' : state === 'ready' ? 'Save PDF' : 'Download PDF'}</span>
      <span className="sr-only md:hidden">{state === 'loading' ? 'Generating PDF' : state === 'ready' ? 'Save PDF' : 'Download PDF'}</span>
    </Button>
    {state === 'error' && <span role="alert" className="absolute right-0 top-full z-50 mt-2 w-64 rounded-md border bg-popover p-3 text-xs text-destructive">{download?.error}</span>}
  </span>;
}
