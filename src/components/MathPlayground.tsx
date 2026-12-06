import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, Grid3x3, Sparkles } from 'lucide-react';
import { HeroAbacusStage } from '../features/three/HeroAbacusStage';
import { RubiksCubeStage } from '../features/three/RubiksCubeStage';

const VEDIC_EXAMPLES = [
  { a: 23, b: 11, left: 2, mid: '2 + 3 = 5', right: 3, answer: 253 },
  { a: 34, b: 11, left: 3, mid: '3 + 4 = 7', right: 4, answer: 374 },
  { a: 45, b: 11, left: 4, mid: '4 + 5 = 9', right: 5, answer: 495 },
  { a: 58, b: 11, left: 5, mid: '5 + 8 = 13 (carry 1)', right: 8, answer: 638 },
];

export const MathPlayground: React.FC = () => {
  const [selectedTable, setSelectedTable] = useState<number>(6);
  const [vedicIndex, setVedicIndex] = useState<number>(0);

  const currentVedic = VEDIC_EXAMPLES[vedicIndex % VEDIC_EXAMPLES.length]!;

  return (
    <section
      id="math-playground"
      className="py-14 sm:py-16 math-dots-bg border-y border-amber-200/70 dark:border-emerald-900"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF9E6] dark:bg-amber-950/60 border border-[#F8B91E] text-[#9A6B00] dark:text-amber-300 text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Interactive Math &amp; Brain Playground</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172347] dark:text-white">
              Play With Numbers, Beads &amp; Cubes
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-emerald-100/80">
              Try our interactive 3D Abacus, spin and solve the 3D Rubik&apos;s Cube, explore
              multiplication patterns, and see a live Vedic Maths shortcut.
            </p>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 min-h-11 text-sm font-bold text-[#172347] dark:text-amber-300 hover:text-[#F26A21]"
          >
            <span>See Related Courses</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Row 1: 3D Abacus + 3D Rubik's Cube */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <HeroAbacusStage compact title="Abacus · Try Counting Live" />
          <RubiksCubeStage />
        </div>

        {/* Row 2: Clickable Times-Table Grid + Vedic Trick of the Day */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Times-Table Grid */}
          <div className="lg:col-span-7 rounded-3xl border-2 border-[#3AA6F0] bg-white dark:bg-[#071e15] p-5 sm:p-6 shadow-md space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Grid3x3 className="w-5 h-5 text-[#3AA6F0]" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-lg font-bold text-[#172347] dark:text-white">
                    Clickable Times-Table Explorer
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-emerald-100/80">
                    Tap any number (1–12) to highlight its multiples across the grid
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#EEF8FF] dark:bg-[#0b1b29] text-[#0E69A8] dark:text-sky-300 text-xs font-extrabold">
                Multiples of {selectedTable}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: 12 }, (_, idx) => {
                const n = idx + 1;
                const active = selectedTable === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSelectedTable(n)}
                    aria-pressed={active}
                    className={`min-w-10 min-h-10 px-2.5 rounded-xl text-xs font-extrabold transition-colors ${
                      active
                        ? 'bg-[#172347] text-[#F8B91E] shadow-xs'
                        : 'bg-[#EEF8FF] dark:bg-[#082419] text-[#172347] dark:text-emerald-100 hover:bg-[#3AA6F0]/25'
                    }`}
                  >
                    ×{n}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 pt-1">
              {Array.from({ length: 48 }, (_, idx) => {
                const num = idx + 1;
                const isMultiple = num % selectedTable === 0;
                return (
                  <div
                    key={num}
                    className={`h-9 rounded-lg flex items-center justify-center font-mono text-xs font-bold tabular-nums transition-colors ${
                      isMultiple
                        ? 'bg-[#F8B91E] text-[#172347] shadow-xs ring-2 ring-[#172347]/20'
                        : 'bg-slate-50 dark:bg-[#082419] text-slate-500 dark:text-emerald-200/60'
                    }`}
                  >
                    {num}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Vedic Trick of the Day */}
          <div className="lg:col-span-5 rounded-3xl border-2 border-[#F26A21] bg-white dark:bg-[#071e15] p-5 sm:p-6 shadow-md flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-[#F26A21]" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold text-[#172347] dark:text-white">
                    Vedic Trick of the Day
                  </h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3EC] dark:bg-orange-950/60 text-[#B84307] dark:text-orange-300 text-[11px] font-extrabold">
                  Multiply by 11
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/80 leading-relaxed">
                To multiply a 2-digit number by <strong>11</strong>, split its digits apart and
                place their sum in the middle!
              </p>

              <div className="rounded-2xl bg-[#172347] text-white p-5 space-y-3">
                <p className="font-mono text-2xl sm:text-3xl font-extrabold text-[#F8B91E] text-center tabular-nums">
                  {currentVedic.a} × {currentVedic.b} = {currentVedic.answer}
                </p>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-white/10 p-2">
                    <span className="block text-slate-300 text-[10px]">Step 1 · Left</span>
                    <strong className="font-mono text-sm">{currentVedic.left}</strong>
                  </div>
                  <div className="rounded-xl bg-[#F26A21]/30 border border-[#F26A21] p-2">
                    <span className="block text-amber-200 text-[10px]">Step 2 · Middle</span>
                    <strong className="font-mono text-xs">{currentVedic.mid}</strong>
                  </div>
                  <div className="rounded-xl bg-white/10 p-2">
                    <span className="block text-slate-300 text-[10px]">Step 3 · Right</span>
                    <strong className="font-mono text-sm">{currentVedic.right}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setVedicIndex((i) => (i + 1) % VEDIC_EXAMPLES.length)}
                className="min-h-11 px-4 py-2 rounded-xl bg-[#F26A21] hover:bg-[#d85814] text-white text-xs font-bold transition-colors"
              >
                Try Another Example
              </button>
              <Link
                to="/courses/vedic-maths-kids"
                className="text-xs font-bold text-[#172347] dark:text-amber-300 hover:underline inline-flex items-center gap-1"
              >
                <span>Explore Vedic Maths</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
