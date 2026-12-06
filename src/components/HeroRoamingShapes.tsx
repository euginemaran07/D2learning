import React, { useEffect, useRef, useState } from 'react';

type ShapeKind = 'ring' | 'circle' | 'number-circle' | 'symbol';
type BrandTone = 'navy' | 'amber' | 'coral';

interface RoamItem {
  id: string;
  kind: ShapeKind;
  label?: string;
  tone: BrandTone;
  sizePx: number;
  leftPct: number;
  topPct: number;
  durationSec: number;
  delaySec: number;
  variant: 'a' | 'b' | 'c';
  opacityClass: string;
  desktopOnly?: boolean;
}

const TONE_CLASSES: Record<BrandTone, { ring: string; circle: string; symbol: string }> = {
  navy: {
    ring: 'border-2 border-[#172347]/35 dark:border-amber-200/35 bg-transparent',
    circle:
      'bg-[#172347]/10 dark:bg-sky-200/12 text-[#172347] dark:text-slate-100 border border-[#172347]/20 dark:border-sky-200/25',
    symbol: 'text-[#172347] dark:text-slate-200',
  },
  amber: {
    ring: 'border-2 border-[#F8B91E]/65 dark:border-[#F8B91E]/45 bg-transparent',
    circle:
      'bg-[#F8B91E]/22 dark:bg-[#F8B91E]/18 text-[#172347] dark:text-amber-200 border border-[#F8B91E]/45',
    symbol: 'text-[#B57B00] dark:text-amber-300',
  },
  coral: {
    ring: 'border-2 border-[#F26A21]/45 dark:border-[#F26A21]/40 bg-transparent',
    circle:
      'bg-[#F26A21]/14 dark:bg-[#F26A21]/18 text-[#B84307] dark:text-orange-200 border border-[#F26A21]/30',
    symbol: 'text-[#F26A21] dark:text-orange-300',
  },
};

// 18 balanced shapes/numbers: 8 visible on phones + 10 additional on desktop, arranged around/above/beside the compact abacus
const ROAM_ITEMS: RoamItem[] = [
  // Subtle low-contrast backdrop accents behind the left headline column
  {
    id: 'r-ring-left-top',
    kind: 'ring',
    tone: 'amber',
    sizePx: 64,
    leftPct: 4,
    topPct: 12,
    durationSec: 26,
    delaySec: -4,
    variant: 'a',
    opacityClass: 'opacity-20',
  },
  {
    id: 'r-sym-pi-left',
    kind: 'symbol',
    label: 'π',
    tone: 'navy',
    sizePx: 28,
    leftPct: 37,
    topPct: 10,
    durationSec: 22,
    delaySec: -9,
    variant: 'b',
    opacityClass: 'opacity-15',
    desktopOnly: true,
  },
  {
    id: 'r-dot-left-bottom',
    kind: 'circle',
    tone: 'coral',
    sizePx: 32,
    leftPct: 18,
    topPct: 82,
    durationSec: 24,
    delaySec: -12,
    variant: 'c',
    opacityClass: 'opacity-15',
    desktopOnly: true,
  },

  // Above the abacus on desktop (and top-right edges on mobile)
  {
    id: 'r-nc-12',
    kind: 'number-circle',
    label: '12',
    tone: 'amber',
    sizePx: 66,
    leftPct: 57,
    topPct: 5,
    durationSec: 18,
    delaySec: -2,
    variant: 'a',
    opacityClass: 'opacity-25 md:opacity-90',
  },
  {
    id: 'r-ring-top-amber',
    kind: 'ring',
    tone: 'amber',
    sizePx: 44,
    leftPct: 68,
    topPct: 8,
    durationSec: 27,
    delaySec: -6,
    variant: 'a',
    opacityClass: 'opacity-30 md:opacity-75',
    desktopOnly: true,
  },
  {
    id: 'r-sym-equals',
    kind: 'symbol',
    label: '=',
    tone: 'navy',
    sizePx: 30,
    leftPct: 75,
    topPct: 4,
    durationSec: 17,
    delaySec: -9,
    variant: 'b',
    opacityClass: 'opacity-35 md:opacity-80',
    desktopOnly: true,
  },
  {
    id: 'r-nc-7',
    kind: 'number-circle',
    label: '7',
    tone: 'navy',
    sizePx: 54,
    leftPct: 81,
    topPct: 7,
    durationSec: 16,
    delaySec: -7,
    variant: 'b',
    opacityClass: 'opacity-25 md:opacity-85',
  },
  {
    id: 'r-sym-plus',
    kind: 'symbol',
    label: '+',
    tone: 'coral',
    sizePx: 36,
    leftPct: 90,
    topPct: 11,
    durationSec: 15,
    delaySec: -6,
    variant: 'c',
    opacityClass: 'opacity-45 md:opacity-85',
  },

  // Left beside the abacus (gap between hero copy and abacus)
  {
    id: 'r-sym-divide',
    kind: 'symbol',
    label: '÷',
    tone: 'amber',
    sizePx: 32,
    leftPct: 48,
    topPct: 24,
    durationSec: 25,
    delaySec: -8,
    variant: 'a',
    opacityClass: 'opacity-35 md:opacity-85',
    desktopOnly: true,
  },
  {
    id: 'r-nc-25',
    kind: 'number-circle',
    label: '25',
    tone: 'coral',
    sizePx: 62,
    leftPct: 50.5,
    topPct: 48,
    durationSec: 21,
    delaySec: -10,
    variant: 'b',
    opacityClass: 'opacity-40 md:opacity-90',
    desktopOnly: true,
  },
  {
    id: 'r-sym-times',
    kind: 'symbol',
    label: '×',
    tone: 'navy',
    sizePx: 34,
    leftPct: 50,
    topPct: 70,
    durationSec: 19,
    delaySec: -11,
    variant: 'b',
    opacityClass: 'opacity-45 md:opacity-80',
  },

  // Right beside the abacus
  {
    id: 'r-circle-soft-coral',
    kind: 'circle',
    tone: 'coral',
    sizePx: 40,
    leftPct: 91,
    topPct: 33,
    durationSec: 24,
    delaySec: -15,
    variant: 'c',
    opacityClass: 'opacity-35 md:opacity-80',
  },
  {
    id: 'r-sym-sqrt',
    kind: 'symbol',
    label: '√',
    tone: 'navy',
    sizePx: 32,
    leftPct: 93,
    topPct: 52,
    durationSec: 20,
    delaySec: -14,
    variant: 'a',
    opacityClass: 'opacity-35 md:opacity-80',
    desktopOnly: true,
  },
  {
    id: 'r-sym-minus',
    kind: 'symbol',
    label: '−',
    tone: 'amber',
    sizePx: 34,
    leftPct: 91,
    topPct: 74,
    durationSec: 16,
    delaySec: -1,
    variant: 'b',
    opacityClass: 'opacity-45 md:opacity-85',
  },

  // Below the abacus
  {
    id: 'r-sym-percent',
    kind: 'symbol',
    label: '%',
    tone: 'coral',
    sizePx: 30,
    leftPct: 52,
    topPct: 84,
    durationSec: 22,
    delaySec: -4,
    variant: 'c',
    opacityClass: 'opacity-35 md:opacity-80',
    desktopOnly: true,
  },
  {
    id: 'r-ring-bottom-navy',
    kind: 'ring',
    tone: 'navy',
    sizePx: 72,
    leftPct: 60,
    topPct: 76,
    durationSec: 28,
    delaySec: -5,
    variant: 'c',
    opacityClass: 'opacity-30 md:opacity-70',
    desktopOnly: true,
  },
  {
    id: 'r-sym-9',
    kind: 'symbol',
    label: '9',
    tone: 'navy',
    sizePx: 32,
    leftPct: 70,
    topPct: 84,
    durationSec: 20,
    delaySec: -13,
    variant: 'c',
    opacityClass: 'opacity-35 md:opacity-80',
    desktopOnly: true,
  },
  {
    id: 'r-nc-100',
    kind: 'number-circle',
    label: '100',
    tone: 'amber',
    sizePx: 74,
    leftPct: 79,
    topPct: 77,
    durationSec: 23,
    delaySec: -3,
    variant: 'a',
    opacityClass: 'opacity-40 md:opacity-90',
  },
];

export const HeroRoamingShapes: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden'
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      : false
  );
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return undefined;
    const isFinePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return undefined;

    const hero = containerRef.current?.parentElement;
    if (!hero) return undefined;

    const onMove = (e: MouseEvent) => {
      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      setParallax({ x: Math.round(nx * 14), y: Math.round(ny * 10) });
    };
    const onLeave = () => setParallax({ x: 0, y: 0 });

    hero.addEventListener('mousemove', onMove, { passive: true });
    hero.addEventListener('mouseleave', onLeave);
    return () => {
      hero.removeEventListener('mousemove', onMove);
      hero.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion]);

  const paused = reducedMotion || !inView || !tabVisible;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${
        paused ? 'roam-paused' : ''
      }`}
    >
      <div
        className="w-full h-full relative transition-transform duration-300 ease-out"
        style={
          reducedMotion
            ? undefined
            : { transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)` }
        }
      >
        {ROAM_ITEMS.map((item) => {
          const palette = TONE_CLASSES[item.tone];
          const driftClass =
            item.variant === 'a'
              ? 'roam-drift-a'
              : item.variant === 'b'
                ? 'roam-drift-b'
                : 'roam-drift-c';

          const shapeClasses =
            item.kind === 'ring'
              ? `rounded-full ${palette.ring}`
              : item.kind === 'circle' || item.kind === 'number-circle'
                ? `rounded-full ${palette.circle}`
                : `${palette.symbol}`;

          return (
            <span
              key={item.id}
              className={`${
                item.desktopOnly ? 'hidden md:flex' : 'flex'
              } ${driftClass} ${shapeClasses} ${item.opacityClass} absolute items-center justify-center font-display font-extrabold leading-none`}
              style={{
                width: item.sizePx,
                height: item.sizePx,
                left: `${item.leftPct}%`,
                top: `${item.topPct}%`,
                fontSize:
                  item.kind === 'number-circle'
                    ? Math.round(item.sizePx * 0.34)
                    : item.kind === 'symbol'
                      ? Math.round(item.sizePx * 0.85)
                      : undefined,
                animationDuration: `${item.durationSec}s`,
                animationDelay: `${item.delaySec}s`,
              }}
            >
              {item.label}
            </span>
          );
        })}
      </div>
    </div>
  );
};
