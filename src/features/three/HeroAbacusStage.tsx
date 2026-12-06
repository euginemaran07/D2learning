import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { createClickPlayer } from '../../lib/audioClick';
import { AbacusPosterSvg } from '../../components/posters/AbacusPosterSvg';
import {
  computeAbacusValue,
  createInitialAbacusRows,
  decrementAbacus,
  incrementAbacus,
  rowsForValue,
  toggleAbacusBead,
  type AbacusRowsState,
} from './abacusMath';
import { useThreeEnvironment } from './WebGLCapability';

const LazyAbacus3DScene = lazy(() =>
  import('./Abacus3DScene').then((m) => ({ default: m.Abacus3DScene }))
);

const IDLE_SEQUENCE = [3, 7, 10, 15, 22, 30, 12, 0];

interface HeroAbacusStageProps {
  compact?: boolean;
  title?: string;
}

export const HeroAbacusStage: React.FC<HeroAbacusStageProps> = ({
  compact = false,
  title = 'Interactive 10×10 Rainbow Abacus',
}) => {
  const env = useThreeEnvironment();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden'
  );
  const [userInteracted, setUserInteracted] = useState(false);
  const [rows, setRows] = useState<AbacusRowsState>(() => rowsForValue(3));
  const clickPlayerRef = useRef<ReturnType<typeof createClickPlayer> | null>(null);

  useEffect(() => {
    clickPlayerRef.current = createClickPlayer();
    return () => {
      clickPlayerRef.current?.dispose();
      clickPlayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Gentle idle counting demo until user interacts or reduced motion is active
  useEffect(() => {
    if (userInteracted || env.prefersReducedMotion || !inView || !tabVisible) {
      return undefined;
    }
    let idx = 0;
    const timer = window.setInterval(() => {
      idx = (idx + 1) % IDLE_SEQUENCE.length;
      const nextVal = IDLE_SEQUENCE[idx] ?? 0;
      setRows(rowsForValue(nextVal));
    }, 1800);
    return () => window.clearInterval(timer);
  }, [userInteracted, env.prefersReducedMotion, inView, tabVisible]);

  const markInteracted = useCallback(() => {
    setUserInteracted(true);
    clickPlayerRef.current?.play();
  }, []);

  const totalValue = useMemo(() => computeAbacusValue(rows), [rows]);
  const show3D = env.webglSupported && !env.prefersReducedMotion && env.idleReady;
  const isActive = inView && tabVisible;

  const handleIncrement = () => {
    markInteracted();
    setRows((prev) => incrementAbacus(prev));
  };

  const handleDecrement = () => {
    markInteracted();
    setRows((prev) => decrementAbacus(prev));
  };

  const handleReset = () => {
    markInteracted();
    setRows(createInitialAbacusRows());
  };

  const handleSvgBeadClick = (rowIdx: number, beadIdx: number) => {
    markInteracted();
    setRows((prev) => toggleAbacusBead(prev, rowIdx, beadIdx));
  };

  return (
    <div
      ref={containerRef}
      className="relative rounded-3xl border-2 border-[#F8B91E] bg-white/95 dark:bg-[#071e15]/95 shadow-xl p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B84307] dark:text-amber-300">
            {title}
          </p>
          <p className="text-xs text-slate-600 dark:text-emerald-100/80">
            Tap, drag, or use + / − to count beads (0–100)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            aria-live="polite"
            data-testid="hero-abacus-value"
            className="min-w-[3.2ch] px-3 py-1 rounded-xl bg-[#172347] text-[#F8B91E] font-mono text-2xl font-extrabold text-center tabular-nums shadow-xs"
          >
            {totalValue}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleDecrement}
              aria-label="Decrease abacus value by 1"
              className="w-11 h-11 rounded-xl border border-slate-200 dark:border-emerald-800 bg-[#FFFDF7] dark:bg-[#082419] text-[#172347] dark:text-white hover:bg-[#F8B91E]/20 flex items-center justify-center font-bold transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleIncrement}
              aria-label="Increase abacus value by 1"
              className="w-11 h-11 rounded-xl bg-[#172347] hover:bg-[#223466] text-white flex items-center justify-center font-bold transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset abacus to zero"
              className="w-11 h-11 rounded-xl border border-slate-200 dark:border-emerald-800 bg-[#FFFDF7] dark:bg-[#082419] text-slate-700 dark:text-emerald-100 hover:bg-slate-100 dark:hover:bg-emerald-950 flex items-center justify-center transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        className={`relative w-full ${compact ? 'h-56 sm:h-64' : 'h-64 sm:h-72 lg:h-80'} rounded-2xl bg-gradient-to-b from-[#FFF9E6]/80 to-[#FFFDF7] dark:from-[#0a2117] dark:to-[#06150e] border border-[#F8B91E]/40 overflow-hidden flex items-center justify-center`}
      >
        {show3D ? (
          <div className="w-full h-full" aria-hidden="true">
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center p-3">
                  <AbacusPosterSvg rows={rows} className="max-h-full w-auto" />
                </div>
              }
            >
              <LazyAbacus3DScene
                rows={rows}
                onChangeRows={setRows}
                onInteract={markInteracted}
                lowPower={env.lowPower}
                dpr={env.dpr}
                isActive={isActive}
              />
            </Suspense>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center p-2">
            <AbacusPosterSvg
              rows={rows}
              onBeadClick={handleSvgBeadClick}
              className="max-h-full w-auto"
            />
          </div>
        )}
      </div>

      <span className="sr-only">
        Interactive 10 by 10 abacus currently showing a value of {totalValue} out of 100.
      </span>
    </div>
  );
};
