import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Shuffle } from 'lucide-react';
import { RubiksPosterSvg } from '../../components/posters/RubiksPosterSvg';
import { buildSolveMoves, generateScrambleMoves, type CubeMove } from './rubiksLogic';
import { useThreeEnvironment } from './WebGLCapability';

const LazyRubiks3DScene = lazy(() =>
  import('./RubiksCube3DScene').then((m) => ({ default: m.RubiksCube3DScene }))
);

export const RubiksCubeStage: React.FC = () => {
  const env = useThreeEnvironment();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden'
  );
  const [history, setHistory] = useState<CubeMove[]>([]);
  const [moveQueue, setMoveQueue] = useState<CubeMove[]>([]);
  const [isScrambled, setIsScrambled] = useState(false);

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

  const show3D = env.webglSupported && !env.prefersReducedMotion && env.idleReady;
  const isActive = inView && tabVisible;

  const handleScramble = () => {
    const moves = generateScrambleMoves(6);
    setIsScrambled(true);
    if (show3D) {
      setHistory((prev) => [...prev, ...moves]);
      setMoveQueue((prev) => [...prev, ...moves]);
    } else {
      setHistory(moves);
    }
  };

  const handleSolve = () => {
    if (history.length === 0 && !isScrambled) return;
    setIsScrambled(false);
    if (show3D) {
      const solveMoves = buildSolveMoves(history);
      setHistory([]);
      setMoveQueue((prev) => [...prev, ...solveMoves]);
    } else {
      setHistory([]);
    }
  };

  const handleQueueStepDone = useCallback(() => {
    setMoveQueue((prev) => prev.slice(1));
  }, []);

  return (
    <div
      ref={containerRef}
      className="rounded-3xl border-2 border-[#6B33D6] bg-white dark:bg-[#071e15] p-5 shadow-md flex flex-col justify-between gap-4 h-full"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-[#6B33D6] dark:text-purple-300">
            3×3 Rubik&apos;s Cube &amp; Pyraminx
          </span>
          <h3 className="font-display text-lg font-bold text-[#172347] dark:text-white">
            Drag to Spin · Scramble &amp; Solve
          </h3>
        </div>
        <span
          data-testid="rubiks-status"
          className={`px-3 py-1 rounded-full text-xs font-bold ${
            isScrambled
              ? 'bg-purple-100 text-[#5522B5] dark:bg-purple-950/70 dark:text-purple-200'
              : 'bg-emerald-100 text-[#065f46] dark:bg-emerald-950/70 dark:text-emerald-200'
          }`}
        >
          {moveQueue.length > 0 ? 'Turning...' : isScrambled ? 'Scrambled' : 'Solved'}
        </span>
      </div>

      <div className="relative h-56 sm:h-64 rounded-2xl bg-gradient-to-b from-[#F5F0FF] to-[#FFFDF7] dark:from-[#150e26] dark:to-[#071e15] border border-[#6B33D6]/25 overflow-hidden flex items-center justify-center">
        {show3D ? (
          <div className="w-full h-full" aria-hidden="true">
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center p-3">
                  <RubiksPosterSvg scrambled={isScrambled} className="max-h-full w-auto" />
                </div>
              }
            >
              <LazyRubiks3DScene
                moveQueue={moveQueue}
                onQueueStepDone={handleQueueStepDone}
                lowPower={env.lowPower}
                dpr={env.dpr}
                isActive={isActive}
              />
            </Suspense>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center p-3">
            <RubiksPosterSvg scrambled={isScrambled} className="max-h-full w-auto" />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-600 dark:text-emerald-100/80">
          Ages 8–14 workshop · Two cubes provided offline
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleScramble}
            className="min-h-11 px-4 py-2 rounded-xl bg-[#6B33D6] hover:bg-[#5522B5] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Scramble</span>
          </button>
          <button
            type="button"
            onClick={handleSolve}
            disabled={!isScrambled && history.length === 0}
            className="min-h-11 px-4 py-2 rounded-xl border border-[#172347] dark:border-emerald-700 bg-white dark:bg-[#082419] text-[#172347] dark:text-emerald-100 hover:bg-slate-100 dark:hover:bg-emerald-950 disabled:opacity-45 disabled:cursor-not-allowed text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Solve</span>
          </button>
        </div>
      </div>
    </div>
  );
};
