/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, RefreshCw, Target } from 'lucide-react';
import { Point } from '../../engine/mathEngine';
import { InteractiveCoordinateGrid } from './InteractiveCoordinateGrid';
import { useCelebration } from '../common/CelebrationContext';

interface PlotChallenge {
  label: string;
  target: Point;
  quadrant: string;
  hint: string;
}

const CHALLENGES: PlotChallenge[] = [
  { label: 'P', target: { x: 3, y: 4 }, quadrant: 'I', hint: 'Start at (0, 0), move 3 right, then 4 up.' },
  { label: 'Q', target: { x: -4, y: 2 }, quadrant: 'II', hint: 'Start at (0, 0), move 4 left, then 2 up.' },
  { label: 'R', target: { x: -3, y: -5 }, quadrant: 'III', hint: 'Start at (0, 0), move 3 left, then 5 down.' },
  { label: 'S', target: { x: 5, y: -2 }, quadrant: 'IV', hint: 'Start at (0, 0), move 5 right, then 2 down.' },
];

export const InteractivePointPlotLab: React.FC = () => {
  const { celebrate } = useCelebration();
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<Point | null>(null);
  const [inputX, setInputX] = useState('0');
  const [inputY, setInputY] = useState('0');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const current = CHALLENGES[idx];

  const checkPoint = (p: Point) => {
    setPicked(p);
    setInputX(String(p.x));
    setInputY(String(p.y));
    if (p.x === current.target.x && p.y === current.target.y) {
      setStatus('correct');
      celebrate();
    } else {
      setStatus('wrong');
    }
  };

  const handleNext = () => {
    setIdx(prev => (prev + 1) % CHALLENGES.length);
    setPicked(null);
    setStatus('idle');
    setInputX('0');
    setInputY('0');
  };

  return (
    <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 sm:p-6 space-y-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[var(--primary)]">
            <Target className="w-4 h-4" />
            Try It Yourself
          </span>
          <h3 className="text-lg font-black text-[var(--text)]">
            Plot point {current.label}({current.target.x}, {current.target.y})
          </h3>
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium">
            Click the matching grid intersection below, or enter the coordinates directly.
          </p>
        </div>
        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] text-xs font-bold text-[var(--text)] hover:border-[var(--primary)] shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Next Point</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7">
          <InteractiveCoordinateGrid
            objectPolygon={picked ? [picked] : []}
            imagePolygon={status === 'correct' ? [current.target] : undefined}
            objectLabel=""
            imageLabel=""
            objectVertexLabels={[current.label]}
            imageVertexLabels={[current.label]}
            showObjectCoordinates={true}
            showImageCoordinates={false}
            showQuadrants={true}
            onPlotPoint={checkPoint}
            gridSnap={true}
            width={420}
            height={420}
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-3">
            <p className="text-xs font-black text-[var(--text)]">Numeric alternative</p>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-bold text-[var(--muted)] space-y-1">
                <span>x-coordinate</span>
                <input
                  type="number"
                  min={-6}
                  max={6}
                  step={1}
                  value={inputX}
                  onChange={e => setInputX(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] font-mono text-sm"
                />
              </label>
              <label className="text-xs font-bold text-[var(--muted)] space-y-1">
                <span>y-coordinate</span>
                <input
                  type="number"
                  min={-6}
                  max={6}
                  step={1}
                  value={inputY}
                  onChange={e => setInputY(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] font-mono text-sm"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => checkPoint({ x: Number(inputX), y: Number(inputY) })}
              className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:opacity-95 transition-opacity"
            >
              Check Point
            </button>
          </div>

          {status === 'correct' && (
            <div className="p-4 rounded-2xl bg-emerald-500/12 border border-emerald-500/40 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                Spot on! {current.label}({current.target.x}, {current.target.y}) lies in Quadrant {current.quadrant}.
              </div>
            </div>
          )}

          {status === 'wrong' && picked && (
            <div className="p-4 rounded-2xl bg-rose-500/12 border border-rose-500/40 text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300 space-y-1">
              <p>You plotted ({picked.x}, {picked.y}). Not quite there yet!</p>
              <p className="text-[var(--text)] font-medium">Hint: {current.hint}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
