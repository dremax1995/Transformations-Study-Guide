/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MathText } from '../math/MathText';
import { Zap, ShieldAlert, CheckCircle2, AlertTriangle, BookOpen, Layers, Sparkles, Printer } from 'lucide-react';

export const QuickRevision: React.FC = () => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-24 text-[var(--text)]">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-[var(--primary)] uppercase tracking-wider mb-1">
            <Zap className="w-4 h-4 fill-[var(--primary)]" />
            <span>High-Yield CSEC Revision</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Quick Revision Guide
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium mt-1">
            High-yield definitions, essential coordinate mapping rules, and vital distinctions for CSEC Mathematics.
          </p>
        </div>
        <button
          onClick={handlePrint}
          className="no-print flex items-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-[var(--primary)] hover:opacity-90 text-white shadow-md transition-all print:hidden cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Print Revision Sheet</span>
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Core Definitions */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
          <h2 className="text-base font-black text-[var(--primary)] flex items-center space-x-2">
            <BookOpen className="w-4 h-4 text-[var(--primary)]" />
            <span>Essential Definitions</span>
          </h2>
          <div className="space-y-3 text-xs sm:text-sm">
            <div className="p-3.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
              <strong className="text-[var(--text)] font-black">Object:</strong>
              <p className="text-[var(--muted)] mt-0.5">The original shape or point before any transformation is applied (e.g. vertices A, B, C).</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
              <strong className="text-[var(--text)] font-black">Image:</strong>
              <p className="text-[var(--muted)] mt-0.5">The resulting figure after transformation, denoted with prime notation (<MathText math="A', B', C'" />).</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
              <strong className="text-[var(--text)] font-black">Invariant Point:</strong>
              <p className="text-[var(--muted)] mt-0.5">A point that maps directly to itself under a transformation (e.g. any point on a mirror line, or the centre of rotation/enlargement).</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
              <strong className="text-[var(--text)] font-black">Isometry (Congruency):</strong>
              <p className="text-[var(--muted)] mt-0.5">Translations, reflections, and rotations preserve side lengths and angles. Enlargements with |k| = 1 do as well.</p>
            </div>
          </div>
        </div>

        {/* Essential Coordinate Rules */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
          <h2 className="text-base font-black text-[var(--primary)] flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <span>Essential Coordinate Mapping Rules</span>
          </h2>
          <div className="space-y-2.5 text-xs font-mono">
            <div className="p-3 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
              <span className="text-[var(--muted)] font-sans block text-[11px] font-bold mb-0.5">Translation by vector (a, b)ᵀ:</span>
              <MathText math="(x, y) \longrightarrow (x + a, y + b)" />
            </div>
            <div className="p-3 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
              <span className="text-[var(--muted)] font-sans block text-[11px] font-bold mb-0.5">Reflection in x-axis (line y = 0):</span>
              <MathText math="(x, y) \longrightarrow (x, -y)" />
            </div>
            <div className="p-3 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
              <span className="text-[var(--muted)] font-sans block text-[11px] font-bold mb-0.5">Reflection in y-axis (line x = 0):</span>
              <MathText math="(x, y) \longrightarrow (-x, y)" />
            </div>
            <div className="p-3 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
              <span className="text-[var(--muted)] font-sans block text-[11px] font-bold mb-0.5">Reflection in diagonal line y = x:</span>
              <MathText math="(x, y) \longrightarrow (y, x)" />
            </div>
            <div className="p-3 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
              <span className="text-[var(--muted)] font-sans block text-[11px] font-bold mb-0.5">Reflection in diagonal line y = -x:</span>
              <MathText math="(x, y) \longrightarrow (-y, -x)" />
            </div>
            <div className="p-3 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
              <span className="text-[var(--muted)] font-sans block text-[11px] font-bold mb-0.5">90° Anticlockwise rotation about origin:</span>
              <MathText math="(x, y) \longrightarrow (-y, x)" />
            </div>
            <div className="p-3 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
              <span className="text-[var(--muted)] font-sans block text-[11px] font-bold mb-0.5">180° Rotation about origin:</span>
              <MathText math="(x, y) \longrightarrow (-x, -y)" />
            </div>
          </div>
        </div>
      </div>

      {/* High-Yield CSEC Exam Distinctions */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
        <h2 className="text-base font-black text-[var(--primary)] flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Vital CSEC Examination Distinctions</span>
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs leading-relaxed">
          <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-1">
            <span className="font-bold text-[var(--text)] block">Congruent vs Similar</span>
            <p className="text-[var(--muted)]">
              Translations, reflections, rotations, and enlargements with |k| = 1 produce <strong>congruent</strong> shapes. Enlargements with |k| ≠ 1 produce <strong>similar but not congruent</strong> shapes.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-1">
            <span className="font-bold text-[var(--text)] block">Direct vs Opposite Orientation</span>
            <p className="text-[var(--muted)]">
              Translations, rotations, and non-zero enlargements preserve circular vertex order. Reflections reverse orientation (clockwise becomes anticlockwise).
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-1">
            <span className="font-bold text-[var(--text)] block">Linear k vs Area Scale k²</span>
            <p className="text-[var(--muted)]">
              Perimeters and side lengths scale by <MathText math="|k|" />. Area of the image always scales by <MathText math="k^2" />. Area scale factor is never negative.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
