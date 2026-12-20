/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { MathText } from '../math/MathText';
import {
  Zap,
  ShieldAlert,
  BookOpen,
  Sparkles,
  Printer,
  ClipboardCheck,
  Table,
  CheckCircle2,
} from 'lucide-react';

export type RevisionTab = 'guide' | 'approach' | 'table';

interface QuickRevisionProps {
  initialTab?: RevisionTab;
}

const REFERENCE_ROWS = [
  {
    transformation: 'Translation',
    include: 'Name the object and image, state translation, and give the column vector.',
    shape: 'Same size and shape (congruent). Orientation stays the same.',
    rule: String.raw`\begin{pmatrix}x'\\y'\end{pmatrix}=\begin{pmatrix}x+a\\y+b\end{pmatrix}`,
  },
  {
    transformation: 'Reflection',
    include: 'Name the object and image, state reflection, and give the mirror line equation.',
    shape: 'Same size and shape (congruent). Orientation reverses across the mirror line.',
    rule: String.raw`\begin{aligned}\text{x-axis: }&(x,-y)\\\text{y-axis: }&(-x,y)\\y=x:\ &(y,x)\\y=-x:\ &(-y,-x)\end{aligned}`,
  },
  {
    transformation: 'Rotation',
    include: 'Name the object and image, state rotation, centre, angle and direction.',
    shape: 'Same size and shape (congruent). Orientation stays the same.',
    rule: String.raw`\begin{aligned}90^\circ\text{ ACW: }&(-y,x)\\180^\circ:\ &(-x,-y)\\90^\circ\text{ CW: }&(y,-x)\end{aligned}`,
  },
  {
    transformation: 'Enlargement',
    include: 'Name the object and image, state enlargement, centre and signed scale factor k.',
    shape: 'Same shape (similar). Lengths scale by |k|; area scales by k².',
    rule: String.raw`\bigl(a+k(x-a),\ b+k(y-b)\bigr)`,
  },
];

const APPROACH_CARDS = [
  {
    title: 'Translation',
    badge: 'Slide',
    items: [
      'Name both the object and the image clearly (for example, triangle ABC maps to triangle PQR).',
      'State the word translation.',
      'Write the shift as a column vector with horizontal movement on top and vertical movement below.',
      'Check direction carefully: Image minus Object gives the forward vector.',
    ],
    formula: String.raw`\text{Vector} = \begin{pmatrix} x_{\text{image}} - x_{\text{object}} \\ y_{\text{image}} - y_{\text{object}} \end{pmatrix}`,
  },
  {
    title: 'Reflection',
    badge: 'Flip',
    items: [
      'Name both the object and the image clearly.',
      'State the word reflection.',
      'Give the exact equation or name of the mirror line (such as the x-axis, y-axis, x = 2, y = -1, y = x, or y = -x).',
      'Confirm that corresponding vertices are equal perpendicular distances from the mirror line.',
    ],
    formula: String.raw`\text{Midpoint lies on the mirror line}`,
  },
  {
    title: 'Rotation',
    badge: 'Turn',
    items: [
      'Name both the object and the image clearly.',
      'State the word rotation.',
      'Give the centre of rotation as coordinates (x, y).',
      'Give the angle (90°, 180° or 270°) and direction (clockwise or anticlockwise; direction is optional for 180°).',
    ],
    formula: String.raw`\text{Centre} + \text{Angle} + \text{Direction}`,
  },
  {
    title: 'Enlargement',
    badge: 'Resize',
    items: [
      'Name both the object and the image clearly.',
      'State the word enlargement (even when the shape gets smaller).',
      'Give the centre of enlargement as coordinates (x, y), found where rays through matching vertices meet.',
      'Give the signed scale factor k. A negative scale factor places the image on the opposite side of the centre.',
    ],
    formula: String.raw`k = \pm \frac{\text{Image length}}{\text{Object length}}`,
  },
];

export const QuickRevision: React.FC<QuickRevisionProps> = ({ initialTab = 'guide' }) => {
  const [activeTab, setActiveTab] = useState<RevisionTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-24 text-[var(--text)]">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-[var(--primary)] uppercase tracking-wider mb-1">
            <Zap className="w-4 h-4 fill-[var(--primary)]" />
            <span>CSEC Mathematics Revision</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Revision Hub
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium mt-1">
            Quick notes, how to answer CSEC questions for full marks, and the complete reference table in one place.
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

      {/* Unified Tabs */}
      <div
        className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] w-fit no-print print:hidden"
        role="tablist"
        aria-label="Revision sections"
      >
        {[
          { id: 'guide' as const, label: 'Quick Revision Guide', icon: BookOpen },
          { id: 'approach' as const, label: 'How to Approach Questions', icon: ClipboardCheck },
          { id: 'table' as const, label: 'Reference Table', icon: Table },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[var(--primary)] text-white shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab 1: Quick Revision Guide */}
      {activeTab === 'guide' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
              <h2 className="text-base font-black text-[var(--primary)] flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-[var(--primary)]" />
                <span>Essential Definitions</span>
              </h2>
              <div className="space-y-3 text-xs sm:text-sm">
                <div className="p-3.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
                  <strong className="text-[var(--text)] font-black">Object:</strong>
                  <p className="text-[var(--muted)] mt-0.5">The original shape or point before any transformation is applied (for example, vertices A, B, C).</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
                  <strong className="text-[var(--text)] font-black">Image:</strong>
                  <p className="text-[var(--muted)] mt-0.5">The new shape after a move. Some questions use prime marks (<MathText math="A', B', C'" />); others use new labels, such as P for the object and Q for the image.</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
                  <strong className="text-[var(--text)] font-black">Congruent vs similar:</strong>
                  <p className="text-[var(--muted)] mt-0.5">Translations, reflections and rotations keep side lengths and angles equal (congruent). Enlargements keep interior angles equal and shape the same (similar), multiplying side lengths by <MathText math="|k|" />.</p>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
              <h2 className="text-base font-black text-[var(--primary)] flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                <span>Essential Coordinate Mapping Rules</span>
              </h2>
              <div className="space-y-2.5 text-xs font-mono">
                <div className="p-3 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)]">
                  <span className="text-[var(--muted)] font-sans flex items-center gap-1.5 text-[11px] font-bold mb-1">
                    <span>Translation by vector</span>
                    <MathText math="\begin{pmatrix} a \\ b \end{pmatrix}" />:
                  </span>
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

          <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-base font-black text-[var(--primary)] flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Quick Reminders for CSEC</span>
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs leading-relaxed">
              <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-1">
                <span className="font-bold text-[var(--text)] block">Orientation</span>
                <p className="text-[var(--muted)]">
                  Translations, rotations and positive enlargements preserve orientation. Reflections reverse orientation.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-1">
                <span className="font-bold text-[var(--text)] block">Combined moves</span>
                <p className="text-[var(--muted)]">
                  Always apply the first move to the object to get the intermediate image, then apply the second move to that intermediate image.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-1">
                <span className="font-bold text-[var(--text)] block">Side length and area</span>
                <p className="text-[var(--muted)]">
                  Multiply side lengths by <MathText math="|k|" />. The image area changes by <MathText math="k^2" />. Area is always positive.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: How to Approach CSEC Questions */}
      {activeTab === 'approach' && (
        <div className="space-y-6">
          <div className="p-5 rounded-3xl bg-[var(--primary)]/10 border border-[var(--primary)]/25 text-xs sm:text-sm leading-relaxed">
            <strong className="text-[var(--primary)] block mb-1">Universal Rule for Full Marks</strong>
            Always begin by naming <strong>both the object and the image</strong> using the exact labels given in the question, then identify the single transformation type and state every required detail below.
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {APPROACH_CARDS.map(card => (
              <div
                key={card.title}
                className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                  <h2 className="text-lg font-black text-[var(--primary)]">{card.title}</h2>
                  <span className="px-2.5 py-1 rounded-lg bg-[var(--surface-hover)] text-[11px] font-bold text-[var(--muted)] uppercase">
                    {card.badge}
                  </span>
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[var(--text)]">
                  {card.items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="p-3 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-center overflow-x-auto scrollbar-hidden">
                  <MathText math={card.formula} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Complete Reference Table */}
      {activeTab === 'table' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-[var(--border)] overflow-hidden shadow-sm bg-[var(--surface)]">
            <div className="overflow-x-auto scrollbar-hidden">
              <table className="w-full min-w-[680px] text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)]">
                    <th className="p-4 font-black">Transformation</th>
                    <th className="p-4 font-black">What to include for full marks</th>
                    <th className="p-4 font-black">Effect on the shape</th>
                    <th className="p-4 font-black">Coordinate rule</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {REFERENCE_ROWS.map(row => (
                    <tr key={row.transformation} className="hover:bg-[var(--surface-hover)] transition-colors align-top">
                      <td className="p-4 font-black text-[var(--primary)]">{row.transformation}</td>
                      <td className="p-4 font-medium leading-relaxed">{row.include}</td>
                      <td className="p-4 font-medium leading-relaxed">{row.shape}</td>
                      <td className="p-4 font-mono text-xs"><MathText math={row.rule} display /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-3">
            <h2 className="text-base font-black text-[var(--primary)] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Syllabus Scope Note (May/June 2027)</span>
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
              This study guide covers geometric transformations using coordinates, diagrams, constructions and column vectors for translations. Matrix transformation methods are excluded from this revision sheet.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
