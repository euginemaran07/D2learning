import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from './ui/Button';
import styles from './VirtualAbacus.module.css';

const RODS = 13;
const SP = 60;
const X0 = 76;
const BH = 32;
const UTOP = 22;
const UH = 118;
const LTOP = 170;
const LH = 228;

interface RodState {
  up: boolean;
  k: number;
}

function createInitialRods(): RodState[] {
  return Array.from({ length: RODS }, () => ({ up: false, k: 0 }));
}

export const VirtualAbacus: React.FC = () => {
  const [rods, setRods] = useState<RodState[]>(createInitialRods);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const scaleRef = useRef<HTMLDivElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playClick = useCallback(() => {
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = 180;
      gain.gain.value = 0.05;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
      osc.stop(ctx.currentTime + 0.08);
    } catch {
      // Ignore Web Audio errors when autoplay/audio context is restricted
    }
  }, []);

  useEffect(() => {
    const stageEl = stageRef.current;
    const fit = () => {
      const scaleEl = scaleRef.current;
      if (!scaleEl || !stageEl) return;
      const availableWidth = stageEl.clientWidth;
      if (availableWidth <= 0) return;
      const k = Math.min(1, availableWidth / 880);
      scaleEl.style.transform = `scale(${k})`;
      stageEl.style.setProperty('--abacus-stage-h', `${Math.ceil(460 * k)}px`);
    };

    const onPointerMove = (e: PointerEvent) => {
      const boardEl = boardRef.current;
      if (!boardEl || window.innerWidth <= 0) return;
      const deg = (e.clientX / window.innerWidth - 0.5) * 16;
      boardEl.style.setProperty('--abacus-ry', `${deg}deg`);
    };

    fit();
    let observer: ResizeObserver | null = null;
    if (stageEl && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(fit);
      observer.observe(stageEl);
    }
    window.addEventListener('resize', fit);
    window.addEventListener('pointermove', onPointerMove);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', fit);
      window.removeEventListener('pointermove', onPointerMove);
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const toggleFive = (rodIndex: number) => {
    playClick();
    setRods((prev) =>
      prev.map((rod, idx) => (idx === rodIndex ? { ...rod, up: !rod.up } : rod))
    );
  };

  const toggleOne = (rodIndex: number, beadIndex: number) => {
    playClick();
    setRods((prev) =>
      prev.map((rod, idx) =>
        idx === rodIndex ? { ...rod, k: beadIndex < rod.k ? beadIndex : beadIndex + 1 } : rod
      )
    );
  };

  const handleClear = () => {
    playClick();
    setRods(createInitialRods());
  };

  const formattedNumber = useMemo(() => {
    const raw = rods.map((s) => (s.up ? 5 : 0) + s.k).join('');
    const trimmed = raw.replace(/^0+(?=\d)/, '');
    return Number(trimmed || '0').toLocaleString('en-US');
  }, [rods]);

  const handleBeadKeyDown = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  };

  return (
    <div className={styles.abacusRoot}>
      <div className="flex flex-wrap items-center justify-between gap-2.5 w-full">
        <div
          aria-live="polite"
          data-testid="abacus-readout"
          className="flex-1 min-w-[6ch] rounded-xl border border-[#e2e8f0] dark:border-emerald-800 bg-[#f0faf5] dark:bg-[#082419] px-3.5 py-1.5 text-right font-mono text-xl sm:text-2xl font-bold text-[#063a23] dark:text-emerald-100 tabular-nums"
        >
          {formattedNumber}
        </div>
        <Button variant="primary" size="sm" onClick={handleClear}>
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear</span>
        </Button>
      </div>

      <div ref={stageRef} className={styles.stage}>
        <div ref={scaleRef} className={styles.scale}>
          <div ref={boardRef} className={styles.board}>
            <div className={styles.frame} />
            <div className={styles.beam}>
              {Array.from({ length: RODS }, (_, r) =>
                r % 3 === 1 ? (
                  <i
                    key={`dot-${r}`}
                    className={styles.beamDot}
                    style={{ left: `${X0 + r * SP - 22}px` }}
                  />
                ) : null
              )}
            </div>

            {rods.map((rod, r) => {
              const x = X0 + r * SP;
              const yFive = rod.up ? UTOP + UH - BH - 4 : UTOP + 4;

              return (
                <React.Fragment key={`rod-${r}`}>
                  <div className={styles.rod} style={{ left: `${x}px` }} />

                  {/* Upper 5-value teal bead */}
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label={`Five bead, rod ${r + 1}`}
                    aria-pressed={rod.up}
                    className={`${styles.bead} ${styles.beadUp}`}
                    style={{
                      left: `${x}px`,
                      transform: `translate3d(0, ${yFive}px, 4px)`,
                    }}
                    onClick={() => toggleFive(r)}
                    onKeyDown={(e) => handleBeadKeyDown(e, () => toggleFive(r))}
                  >
                    <b className={`${styles.beadPart} ${styles.beadBot}`} />
                    <b className={`${styles.beadPart} ${styles.beadMid}`} />
                    <b className={`${styles.beadPart} ${styles.beadTop}`} />
                  </div>

                  {/* Lower four 1-value rust beads */}
                  {Array.from({ length: 4 }, (_, i) => {
                    const yOne = i < rod.k ? LTOP + 4 + i * BH : LTOP + LH - (4 - i) * BH - 4;
                    return (
                      <div
                        key={`one-${r}-${i}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`One bead ${i + 1}, rod ${r + 1}`}
                        aria-pressed={i < rod.k}
                        className={styles.bead}
                        style={{
                          left: `${x}px`,
                          transform: `translate3d(0, ${yOne}px, 4px)`,
                        }}
                        onClick={() => toggleOne(r, i)}
                        onKeyDown={(e) => handleBeadKeyDown(e, () => toggleOne(r, i))}
                      >
                        <b className={`${styles.beadPart} ${styles.beadBot}`} />
                        <b className={`${styles.beadPart} ${styles.beadMid}`} />
                        <b className={`${styles.beadPart} ${styles.beadTop}`} />
                      </div>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      <p className="text-[11px] font-medium text-slate-500 dark:text-emerald-200/75 text-center">
        Teal beads = 5 · Rust beads = 1
      </p>
    </div>
  );
};
