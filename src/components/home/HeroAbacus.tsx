import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './HeroAbacus.css';

const SP = 60;
const X0 = 76;
const BH = 32;
const UTOP = 22;
const UH = 118;
const LTOP = 170;
const LH = 228;
const MAX_RODS = 13;

export interface RodState {
  up: boolean;
  k: number;
}

function getResponsiveRodCount(viewportWidth: number): number {
  if (viewportWidth >= 1024) return 13;
  if (viewportWidth >= 640) return 9;
  return 7;
}

export const HeroAbacus: React.FC = () => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const movingTimerRef = useRef<number | null>(null);
  const beadRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const [rods, setRods] = useState<RodState[]>(() =>
    Array.from({ length: MAX_RODS }, () => ({ up: false, k: 0 }))
  );
  const [rodCount, setRodCount] = useState<number>(() =>
    typeof window !== 'undefined' ? getResponsiveRodCount(window.innerWidth) : 13
  );
  const [scale, setScale] = useState<number>(1);
  const [isMoving, setIsMoving] = useState<boolean>(false);
  const [focusedCell, setFocusedCell] = useState<{ rod: number; row: number }>({
    rod: 0,
    row: 0,
  });

  const boardWidth = 140 + (rodCount - 1) * SP;

  // Responsive rod count based on breakpoint (>=1024px: 13, tablet: 9, phone: 7)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onResize = () => {
      setRodCount(getResponsiveRodCount(window.innerWidth));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Clamp roving focus when rodCount decreases on resize
  useEffect(() => {
    setFocusedCell((prev) =>
      prev.rod >= rodCount ? { rod: rodCount - 1, row: prev.row } : prev
    );
  }, [rodCount]);

  // Scale to container width via ResizeObserver (never causes horizontal overflow)
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || typeof ResizeObserver === 'undefined') return undefined;

    const updateScale = (width: number) => {
      if (width <= 0) return;
      const next = Math.min(1, width / boardWidth);
      setScale(next);
    };

    updateScale(stageEl.getBoundingClientRect().width);
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) updateScale(entry.contentRect.width);
    });
    ro.observe(stageEl);
    return () => ro.disconnect();
  }, [boardWidth]);

  // Hero-scoped pointer tilt (disabled on touch devices & reduced motion)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const prefersReduced = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
    const finePointer = Boolean(
      window.matchMedia?.('(hover: hover) and (pointer: fine)').matches
    );
    if (prefersReduced || !finePointer) return undefined;

    const heroEl = rootRef.current?.closest('section') ?? rootRef.current;
    if (!heroEl) return undefined;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = heroEl.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = (e.clientX - rect.left) / rect.width - 0.5;
      boardRef.current?.style.setProperty('--ha-ry', `${ratio * 16}deg`);
    };
    const onPointerLeave = () => {
      boardRef.current?.style.setProperty('--ha-ry', '0deg');
    };

    heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
    heroEl.addEventListener('pointerleave', onPointerLeave);
    return () => {
      heroEl.removeEventListener('pointermove', onPointerMove);
      heroEl.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  // Clean up audio context & movement timer on unmount
  useEffect(() => {
    return () => {
      if (movingTimerRef.current !== null) {
        window.clearTimeout(movingTimerRef.current);
      }
      if (audioRef.current) {
        void audioRef.current.close().catch(() => {});
        audioRef.current = null;
      }
    };
  }, []);

  const playClick = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioRef.current) {
        audioRef.current = new AudioCtx();
      }
      const audio = audioRef.current;
      if (audio.state === 'suspended') {
        void audio.resume();
      }
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = 'square';
      o.frequency.value = 180;
      g.gain.value = 0.05;
      o.connect(g);
      g.connect(audio.destination);
      o.start();
      g.gain.setTargetAtTime(0, audio.currentTime, 0.02);
      o.stop(audio.currentTime + 0.08);
    } catch {
      // Audio playback skipped cleanly if blocked or unavailable
    }
  }, []);

  const triggerMoveHint = useCallback(() => {
    setIsMoving(true);
    if (movingTimerRef.current !== null) {
      window.clearTimeout(movingTimerRef.current);
    }
    movingTimerRef.current = window.setTimeout(() => {
      setIsMoving(false);
    }, 360);
  }, []);

  const toggleFiveBead = useCallback(
    (rodIdx: number) => {
      playClick();
      triggerMoveHint();
      setFocusedCell({ rod: rodIdx, row: 0 });
      setRods((prev) => prev.map((s, idx) => (idx === rodIdx ? { ...s, up: !s.up } : s)));
    },
    [playClick, triggerMoveHint]
  );

  const toggleOneBead = useCallback(
    (rodIdx: number, beadIdx: number) => {
      playClick();
      triggerMoveHint();
      setFocusedCell({ rod: rodIdx, row: beadIdx + 1 });
      setRods((prev) =>
        prev.map((s, idx) => {
          if (idx !== rodIdx) return s;
          const nextK = beadIdx < s.k ? beadIdx : beadIdx + 1;
          return { ...s, k: nextK };
        })
      );
    },
    [playClick, triggerMoveHint]
  );

  const moveFocus = useCallback((nextRod: number, nextRow: number) => {
    setFocusedCell({ rod: nextRod, row: nextRow });
    beadRefs.current.get(`${nextRod}-${nextRow}`)?.focus();
  }, []);

  const handleBeadKeyDown = useCallback(
    (e: React.KeyboardEvent, rodIdx: number, rowIdx: number) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (rowIdx === 0) {
          toggleFiveBead(rodIdx);
        } else {
          toggleOneBead(rodIdx, rowIdx - 1);
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveFocus((rodIdx + 1) % rodCount, rowIdx);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveFocus((rodIdx - 1 + rodCount) % rodCount, rowIdx);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveFocus(rodIdx, Math.min(4, rowIdx + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveFocus(rodIdx, Math.max(0, rowIdx - 1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        moveFocus(0, rowIdx);
      } else if (e.key === 'End') {
        e.preventDefault();
        moveFocus(rodCount - 1, rowIdx);
      }
    },
    [moveFocus, rodCount, toggleFiveBead, toggleOneBead]
  );

  const visibleRods = useMemo(() => rods.slice(0, rodCount), [rods, rodCount]);

  const announcedValue = useMemo(() => {
    const digits = visibleRods.map((s) => (s.up ? 5 : 0) + s.k).join('');
    const normalized = digits.replace(/^0+(?=\d)/, '');
    return Number(normalized || '0').toLocaleString('en-US');
  }, [visibleRods]);

  const setBeadRef = useCallback(
    (key: string) => (el: HTMLDivElement | null) => {
      if (el) {
        beadRefs.current.set(key, el);
      } else {
        beadRefs.current.delete(key);
      }
    },
    []
  );

  const stageHeightPx = Math.round(456 * scale);
  const scaledWidthPx = Math.floor(boardWidth * scale);

  return (
    <div ref={rootRef} className="hero-abacus" role="group" aria-label="Abacus">
      <span className="sr-only" aria-live="polite" data-testid="hero-abacus-sr-value">
        {announcedValue}
      </span>

      <div
        ref={stageRef}
        className="stage"
        style={{ '--ha-stage-h': `${stageHeightPx}px` } as React.CSSProperties}
      >
        <div
          className="scaled-box"
          style={{ width: `${scaledWidthPx}px`, height: `${stageHeightPx}px` }}
        >
          <div
            className="scale"
            style={{
              width: `${boardWidth}px`,
              transform: `scale(${scale})`,
            }}
          >
            <div ref={boardRef} className="board" style={{ width: `${boardWidth}px` }}>
              <div className="frame" />
              <div className="beam">
                {visibleRods.map((_, r) => {
                  if (r % 3 !== 1) return null;
                  const x = X0 + r * SP;
                  return (
                    <i key={`dot-${r}`} className="beam-dot" style={{ left: `${x - 22}px` }} />
                  );
                })}
              </div>

              {visibleRods.map((rodState, r) => {
                const x = X0 + r * SP;
                const fiveY = rodState.up ? UTOP + UH - BH - 4 : UTOP + 4;
                const isFiveFocused = focusedCell.rod === r && focusedCell.row === 0;

                return (
                  <React.Fragment key={`rod-${r}`}>
                    <div className="rod" style={{ left: `${x}px` }} />

                    {/* Five (upper teal) bead */}
                    <div
                      ref={setBeadRef(`${r}-0`)}
                      role="button"
                      tabIndex={isFiveFocused ? 0 : -1}
                      aria-pressed={rodState.up}
                      aria-label={`Five bead, rod ${r + 1}`}
                      onClick={() => toggleFiveBead(r)}
                      onKeyDown={(e) => handleBeadKeyDown(e, r, 0)}
                      className={`bead up${isMoving ? ' is-moving' : ''}`}
                      style={{
                        left: `${x}px`,
                        transform: `translate3d(0, ${fiveY}px, 4px)`,
                      }}
                    >
                      <b className="d" />
                      <b className="m" />
                      <b className="t" />
                    </div>

                    {/* Four one (lower rust) beads */}
                    {[0, 1, 2, 3].map((i) => {
                      const oneY =
                        i < rodState.k ? LTOP + 4 + i * BH : LTOP + LH - (4 - i) * BH - 4;
                      const rowIdx = i + 1;
                      const isOneFocused = focusedCell.rod === r && focusedCell.row === rowIdx;

                      return (
                        <div
                          key={`one-${r}-${i}`}
                          ref={setBeadRef(`${r}-${rowIdx}`)}
                          role="button"
                          tabIndex={isOneFocused ? 0 : -1}
                          aria-pressed={i < rodState.k}
                          aria-label={`One bead ${i + 1}, rod ${r + 1}`}
                          onClick={() => toggleOneBead(r, i)}
                          onKeyDown={(e) => handleBeadKeyDown(e, r, rowIdx)}
                          className={`bead${isMoving ? ' is-moving' : ''}`}
                          style={{
                            left: `${x}px`,
                            transform: `translate3d(0, ${oneY}px, 4px)`,
                          }}
                        >
                          <b className="d" />
                          <b className="m" />
                          <b className="t" />
                        </div>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
