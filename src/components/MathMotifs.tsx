import React, { useEffect, useRef, useState } from 'react';

/**
 * Number-line section divider with tick marks and a bead that slides gently on scroll.
 */
export const NumberLineDivider: React.FC<{ label?: string }> = ({ label }) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0.3);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const update = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = 1 - (rect.top + rect.height * 0.5) / (vh + rect.height);
      setProgress(Math.max(0.08, Math.min(0.92, raw)));
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div ref={trackRef} className="max-w-7xl mx-auto px-4 sm:px-8 py-4" aria-hidden="true">
      <div className="relative flex items-center justify-between h-8">
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-[var(--border-default)] rounded-full" />
        {Array.from({ length: 11 }, (_, n) => (
          <div key={n} className="relative z-10 flex flex-col items-center">
            <span className="w-0.5 h-2.5 bg-[var(--accent-primary)]/45 rounded-full" />
            <span className="text-[10px] font-mono font-bold text-[var(--text-muted)] mt-0.5">
              {n}
            </span>
          </div>
        ))}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 w-5 h-5 rounded-full bg-[var(--accent-primary)] border-2 border-[var(--surface-card)] shadow-sm transition-transform duration-150"
          style={{ left: `${progress * 100}%` }}
        />
        {label && <span className="sr-only">{label}</span>}
      </div>
    </div>
  );
};

/**
 * Hand-drawn chalk equation card/pill in Finger Math style.
 */
export const ChalkEquation: React.FC<{
  equation?: string;
  caption?: string;
  className?: string;
}> = ({ equation = '2 + 2 = 4', caption = 'Finger Math · Easy & Visual', className = '' }) => {
  return (
    <div
      className={`inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[var(--surface-dark)] text-white border border-[var(--border-strong)] shadow-sm ${className}`}
    >
      <svg width="34" height="24" viewBox="0 0 34 24" className="shrink-0" aria-hidden="true">
        <path
          d="M3 17 Q 9 4, 15 16 T 30 8"
          fill="none"
          stroke="#7fbf98"
          strokeWidth="2.8"
          strokeLinecap="round"
          className="chalk-draw"
        />
      </svg>
      <div>
        <p className="font-mono text-sm sm:text-base font-extrabold tracking-wide text-[var(--green-200)]">
          {equation}
        </p>
        <p className="text-[11px] text-[var(--text-on-dark-muted)]">{caption}</p>
      </div>
    </div>
  );
};

/**
 * Decorative geometric shapes (tangram triangle + squares + dotted bead pattern).
 */
export const GeometricCornerDecor: React.FC<{ color?: string }> = ({ color = '#1a6839' }) => (
  <svg
    width="72"
    height="72"
    viewBox="0 0 72 72"
    className="pointer-events-none select-none opacity-25"
    aria-hidden="true"
  >
    <polygon points="10,60 38,12 62,60" fill={color} />
    <circle cx="56" cy="18" r="7" fill="#7fbf98" />
    <rect x="8" y="10" width="12" height="12" rx="3" fill="#268049" />
  </svg>
);
