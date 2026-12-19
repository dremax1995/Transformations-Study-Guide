/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, Compass, RotateCcw } from 'lucide-react';
import { Point, rotatePoint } from '../../engine/mathEngine';
import { useTheme } from '../../context/ThemeContext';

const CENTRE: Point = { x: 1, y: 1 };
const OBJECT_TRI: Point[] = [
  { x: 2, y: 1 },
  { x: 4, y: 1 },
  { x: 4, y: 3 },
];
const IMAGE_TRI: Point[] = OBJECT_TRI.map(p => rotatePoint(p, 90, CENTRE));
const LABELS = ['A', 'B', 'C'];
const IMG_LABELS = ["A'", "B'", "C'"];

export const InteractiveBisectorLab: React.FC = () => {
  const { colorMode } = useTheme();
  const [drawnPairs, setDrawnPairs] = useState<number[]>([]);
  const [selectedPair, setSelectedPair] = useState<number>(0);
  const [guessX, setGuessX] = useState('');
  const [guessY, setGuessY] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const width = 460;
  const height = 460;
  const padding = 34;
  const gridMin = -4;
  const gridMax = 6;
  const range = gridMax - gridMin;
  const inner = width - padding * 2;
  const toX = (x: number) => padding + ((x - gridMin) / range) * inner;
  const toY = (y: number) => height - (padding + ((y - gridMin) / range) * inner);

  const isDark = colorMode === 'dark';
  const gridStroke = isDark ? '#334155' : '#cbd5e1';
  const axisStroke = isDark ? '#e2e8f0' : '#1e293b';

  const pairColors = ['#0ea5e9', '#f59e0b', '#8b5cf6'];

  const handleDrawBisector = () => {
    setDrawnPairs(prev => (prev.includes(selectedPair) ? prev : [...prev, selectedPair]));
  };

  const handleReset = () => {
    setDrawnPairs([]);
    setGuessX('');
    setGuessY('');
    setFeedback('idle');
  };

  const checkCentre = (x: number, y: number) => {
    setGuessX(String(x));
    setGuessY(String(y));
    if (x === CENTRE.x && y === CENTRE.y) {
      setFeedback('correct');
    } else {
      setFeedback('wrong');
    }
  };

  const handleGridClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * width;
    const ly = ((e.clientY - rect.top) / rect.height) * height;
    const gx = Math.round(gridMin + ((lx - padding) / inner) * range);
    const gy = Math.round(gridMin + ((height - ly - padding) / inner) * range);
    checkCentre(gx, gy);
  };

  const ticks = Array.from({ length: range + 1 }, (_, i) => gridMin + i);

  return (
    <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 sm:p-6 space-y-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[var(--primary)]">
            <Compass className="w-4 h-4" />
            Interactive Construction
          </span>
          <h3 className="text-lg font-black text-[var(--text)] mt-0.5">
            Construct the Perpendicular Bisectors to Find the Centre
          </h3>
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium">
            Choose a matching pair below, draw its perpendicular bisector, then click where two bisectors cross!
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] text-xs font-bold text-[var(--text)] hover:border-[var(--primary)] shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-[440px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <svg viewBox={`0 0 ${width} ${height}`} onClick={handleGridClick} className="w-full h-auto block cursor-crosshair">
              <defs>
                <clipPath id="bisector-lab-clip">
                  <rect x={padding} y={padding} width={inner} height={inner} />
                </clipPath>
              </defs>
              <g clipPath="url(#bisector-lab-clip)">
                {ticks.map(v => (
                  <React.Fragment key={v}>
                    <line x1={toX(v)} y1={padding} x2={toX(v)} y2={height - padding} stroke={v === 0 ? axisStroke : gridStroke} strokeWidth={v === 0 ? 2 : 1} />
                    <line x1={padding} y1={toY(v)} x2={width - padding} y2={toY(v)} stroke={v === 0 ? axisStroke : gridStroke} strokeWidth={v === 0 ? 2 : 1} />
                  </React.Fragment>
                ))}

                {/* Drawn segments + compass arcs + perpendicular bisectors */}
                {drawnPairs.map(pairIdx => {
                  const p = OBJECT_TRI[pairIdx];
                  const q = IMAGE_TRI[pairIdx];
                  const color = pairColors[pairIdx];
                  const sx = toX(p.x);
                  const sy = toY(p.y);
                  const qx = toX(q.x);
                  const qy = toY(q.y);
                  const dx = qx - sx;
                  const dy = qy - sy;
                  const d = Math.hypot(dx, dy) || 1;
                  const r = d * 0.65;
                  const mx = (sx + qx) / 2;
                  const my = (sy + qy) / 2;
                  const nx = -dy / d;
                  const ny = dx / d;
                  const ext = 320;
                  return (
                    <g key={`bp-${pairIdx}`}>
                      <line x1={sx} y1={sy} x2={qx} y2={qy} stroke={color} strokeWidth={1.6} strokeDasharray="4 4" opacity={0.8} />
                      <circle cx={sx} cy={sy} r={r} fill="none" stroke={color} strokeWidth={1.2} strokeDasharray="3 3" opacity={0.3} />
                      <circle cx={qx} cy={qy} r={r} fill="none" stroke={color} strokeWidth={1.2} strokeDasharray="3 3" opacity={0.3} />
                      <line x1={mx - nx * ext} y1={my - ny * ext} x2={mx + nx * ext} y2={my + ny * ext} stroke={color} strokeWidth={2.5} />
                      <circle cx={mx} cy={my} r={3.5} fill={color} />
                    </g>
                  );
                })}

                {/* Object Triangle */}
                <polygon points={OBJECT_TRI.map(p => `${toX(p.x)},${toY(p.y)}`).join(' ')} fill="rgba(16,185,129,0.2)" stroke="#10b981" strokeWidth={2.5} />
                {OBJECT_TRI.map((p, i) => (
                  <g key={`ob-${i}`}>
                    <circle cx={toX(p.x)} cy={toY(p.y)} r={4.5} fill="#10b981" />
                    <text x={toX(p.x) + 8} y={toY(p.y) - 6} paintOrder="stroke" stroke="var(--surface)" strokeWidth={3.5} fill="#059669" className="text-[11px] font-black">{LABELS[i]}</text>
                  </g>
                ))}

                {/* Image Triangle */}
                <polygon points={IMAGE_TRI.map(p => `${toX(p.x)},${toY(p.y)}`).join(' ')} fill="rgba(244,63,94,0.2)" stroke="#f43f5e" strokeWidth={2.5} strokeDasharray="5 3" />
                {IMAGE_TRI.map((p, i) => (
                  <g key={`im-${i}`}>
                    <circle cx={toX(p.x)} cy={toY(p.y)} r={4.5} fill="#f43f5e" />
                    <text x={toX(p.x) - 8} y={toY(p.y) - 6} textAnchor="end" paintOrder="stroke" stroke="var(--surface)" strokeWidth={3.5} fill="#e11d48" className="text-[11px] font-black">{IMG_LABELS[i]}</text>
                  </g>
                ))}

                {/* Verified centre highlight */}
                {feedback === 'correct' && (
                  <g>
                    <circle cx={toX(CENTRE.x)} cy={toY(CENTRE.y)} r={10} fill="rgba(139,92,246,0.25)" />
                    <circle cx={toX(CENTRE.x)} cy={toY(CENTRE.y)} r={5.5} fill="#8b5cf6" stroke="var(--surface)" strokeWidth={2} />
                    <text x={toX(CENTRE.x) + 10} y={toY(CENTRE.y) + 16} paintOrder="stroke" stroke="var(--surface)" strokeWidth={4} fill="#7c3aed" className="text-xs font-black">
                      Centre (1, 1)
                    </text>
                  </g>
                )}
              </g>

              {ticks.map(v => v !== 0 && (
                <React.Fragment key={`t-${v}`}>
                  <text x={toX(v)} y={toY(0) + 14} textAnchor="middle" fill="var(--muted)" className="text-[9.5px] font-mono font-bold">{v}</text>
                  <text x={toX(0) - 7} y={toY(v) + 3.5} textAnchor="end" fill="var(--muted)" className="text-[9.5px] font-mono font-bold">{v}</text>
                </React.Fragment>
              ))}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-[var(--primary)]">Step 1: Pick a matching pair</p>
            <div className="flex flex-wrap gap-2">
              {LABELS.map((l, i) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setSelectedPair(i)}
                  className={`px-4 py-2 rounded-xl text-xs font-black border transition-colors ${
                    selectedPair === i
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--primary)]'
                  }`}
                >
                  Segment {l}{IMG_LABELS[i]} {drawnPairs.includes(i) ? '✓' : ''}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleDrawBisector}
              className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:opacity-95 transition-opacity"
            >
              Draw Perpendicular Bisector of {LABELS[selectedPair]}{IMG_LABELS[selectedPair]}
            </button>
            <p className="text-xs text-[var(--muted)] font-medium">
              Bisectors drawn: {drawnPairs.length} / 3 (you only need <strong>2</strong> to find where they intersect!)
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-[var(--primary)]">Step 2: State the centre of rotation</p>
            <p className="text-xs text-[var(--muted)]">Click the intersection on the grid, or enter the coordinates:</p>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-bold text-[var(--muted)] space-y-1">
                <span>h (x-value)</span>
                <input
                  type="number"
                  value={guessX}
                  onChange={e => setGuessX(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] font-mono text-sm"
                />
              </label>
              <label className="text-xs font-bold text-[var(--muted)] space-y-1">
                <span>k (y-value)</span>
                <input
                  type="number"
                  value={guessY}
                  onChange={e => setGuessY(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] font-mono text-sm"
                />
              </label>
            </div>
            <button
              type="button"
              disabled={guessX.trim() === '' || guessY.trim() === ''}
              onClick={() => checkCentre(Number(guessX), Number(guessY))}
              className="w-full py-2.5 rounded-xl border border-[var(--primary)] text-[var(--primary)] bg-[var(--primary)]/10 text-xs font-black hover:bg-[var(--primary)]/20 transition-colors disabled:opacity-45"
            >
              Check Centre
            </button>
          </div>

          {feedback === 'correct' && (
            <div className="p-4 rounded-2xl bg-emerald-500/12 border border-emerald-500/40 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <span>
                Correct! All perpendicular bisectors intersect at <strong>(1, 1)</strong>. Full description: Rotation of 90° anticlockwise about the centre (1, 1).
              </span>
            </div>
          )}
          {feedback === 'wrong' && (
            <div className="p-4 rounded-2xl bg-rose-500/12 border border-rose-500/40 text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300">
              Not quite ({guessX}, {guessY}). Draw at least two bisectors (try AA′ and BB′) and read the exact intersection point where the lines cross!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
