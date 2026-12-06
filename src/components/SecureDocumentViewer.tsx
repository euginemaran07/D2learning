import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Lock, ShieldCheck, ZoomIn, ZoomOut } from 'lucide-react';
import type { DocumentDTO } from '@shared/types/domain';
import { Skeleton } from './ui/Skeleton';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface SecureDocumentViewerProps {
  document: DocumentDTO;
  viewerLabel: string;
}

export const SecureDocumentViewer: React.FC<SecureDocumentViewerProps> = ({
  document: doc,
  viewerLabel,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1.25);
  const [numPages, setNumPages] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageObjectUrl, setImageObjectUrl] = useState<string | null>(null);
  const [textPreview, setTextPreview] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'u'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let createdUrl: string | null = null;

    setLoading(true);
    setError(null);
    setPdfBytes(null);
    setImageObjectUrl(null);
    setTextPreview(null);
    setNumPages(0);

    (async () => {
      try {
        const res = await fetch(`/api/v1/documents/${doc.id}/view`, {
          credentials: 'include',
        });
        if (!res.ok) {
          throw new Error(`Unable to open document (${res.status})`);
        }
        const contentType =
          res.headers.get('content-type') ?? doc.mimeType ?? 'application/pdf';
        if (contentType.startsWith('image/')) {
          const blob = await res.blob();
          createdUrl = URL.createObjectURL(blob);
          if (!cancelled) setImageObjectUrl(createdUrl);
        } else if (contentType.startsWith('text/')) {
          const text = await res.text();
          if (!cancelled) setTextPreview(text);
        } else {
          const buffer = await res.arrayBuffer();
          if (!cancelled) setPdfBytes(new Uint8Array(buffer));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load document');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [doc.id, doc.mimeType]);

  useEffect(() => {
    if (!pdfBytes || !containerRef.current) return;
    let cancelled = false;
    const host = containerRef.current;
    host.innerHTML = '';

    (async () => {
      try {
        const loadingTask = pdfjsLib.getDocument({ data: pdfBytes.slice() });
        const pdf = await loadingTask.promise;
        if (cancelled) return;
        setNumPages(pdf.numPages);

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          if (cancelled) return;
          const page = await pdf.getPage(pageNumber);
          const viewport = page.getViewport({ scale });

          const pageWrapper = document.createElement('div');
          pageWrapper.className =
            'relative mx-auto bg-white shadow-md rounded-xl overflow-hidden border border-[var(--border-subtle)]';
          pageWrapper.style.width = `${viewport.width}px`;
          pageWrapper.style.maxWidth = '100%';

          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.className = 'block w-full h-auto select-none pointer-events-none';
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;

          await page.render({ canvasContext: ctx, viewport, canvas }).promise;

          // Subtle repeating watermark overlay identifying viewer
          const watermark = document.createElement('div');
          watermark.className =
            'pointer-events-none select-none absolute inset-0 overflow-hidden grid grid-cols-2 gap-10 p-6 opacity-15 -rotate-24 items-center justify-items-center';
          for (let i = 0; i < 6; i += 1) {
            const stamp = document.createElement('span');
            stamp.className =
              'text-xs font-bold text-[var(--accent-primary)] tracking-wider whitespace-nowrap';
            stamp.textContent = `${viewerLabel} · WEB VIEW ONLY`;
            watermark.appendChild(stamp);
          }

          pageWrapper.appendChild(canvas);
          pageWrapper.appendChild(watermark);
          host.appendChild(pageWrapper);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to render PDF');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pdfBytes, scale, viewerLabel]);

  return (
    <div className="space-y-3 select-none" onContextMenu={(e) => e.preventDefault()}>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--surface-tint)] px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-[var(--text-primary)] font-semibold">
          <Lock className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
          <span>Web View Only · Downloads Disabled</span>
          {numPages > 0 && (
            <span className="text-[var(--text-muted)]">
              ({numPages} page{numPages > 1 ? 's' : ''})
            </span>
          )}
        </div>
        {pdfBytes && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(0.75, Number((s - 0.2).toFixed(2))))}
              aria-label="Zoom out"
              className="p-1.5 rounded-lg bg-[var(--surface-card)] border border-[var(--border-default)] text-[var(--text-primary)]"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-bold tabular-nums">{Math.round(scale * 100)}%</span>
            <button
              type="button"
              onClick={() => setScale((s) => Math.min(2.2, Number((s + 0.2).toFixed(2))))}
              aria-label="Zoom in"
              className="p-1.5 rounded-lg bg-[var(--surface-card)] border border-[var(--border-default)] text-[var(--text-primary)]"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {loading && (
        <div className="space-y-3">
          <Skeleton className="h-64 w-full" />
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4 text-xs font-semibold text-[var(--danger-text)]">
          {error}
        </div>
      )}

      {imageObjectUrl && (
        <div className="relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 flex justify-center">
          <img
            src={imageObjectUrl}
            alt={doc.title}
            draggable={false}
            className="max-h-[65dvh] w-auto object-contain select-none"
          />
          <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-20 -rotate-12">
            <span className="text-sm font-bold text-[var(--accent-primary)]">
              {viewerLabel} · WEB VIEW ONLY
            </span>
          </div>
        </div>
      )}

      {textPreview && (
        <div className="relative rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 text-xs font-mono text-[var(--text-primary)] whitespace-pre-wrap max-h-[60dvh] overflow-y-auto">
          {textPreview}
        </div>
      )}

      <div ref={containerRef} className="space-y-4 overflow-x-auto py-1" />

      <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
        <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
        <span>
          Watermarked for {viewerLabel}. All document views are recorded in the audit log.
        </span>
      </div>
    </div>
  );
};

export default SecureDocumentViewer;
