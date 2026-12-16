/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MathText } from '../math/MathText';
import { Table, Printer, Sparkles, BookOpen } from 'lucide-react';

export const ReferenceTable: React.FC = () => {
  const handlePrint = () => {
    window.print();
  };

  const tableData = [
    {
      trans: 'Translation',
      req: 'Column vector \\begin{pmatrix} a \\\\ b \\end{pmatrix}',
      cong: 'Congruent (lengths & angles preserved)',
      orient: 'Preserved',
      invariant: 'None if the vector is non-zero; all points if it is \\begin{pmatrix} 0 \\\\ 0 \\end{pmatrix}',
      rule: '(x + a, y + b)',
    },
    {
      trans: 'Reflection',
      req: 'Equation of the mirror line (e.g. x = 2, y = -x)',
      cong: 'Congruent (isometry)',
      orient: 'Reversed (lateral inversion)',
      invariant: 'Every point on the mirror line',
      rule: 'x-axis: (x, -y)<br/>y-axis: (-x, y)<br/>y = x: (y, x)',
    },
    {
      trans: 'Rotation',
      req: 'Centre (h, k), angle (°), direction (clockwise / anticlockwise)',
      cong: 'Congruent (isometry)',
      orient: 'Preserved',
      invariant: 'Centre if the angle is not a multiple of 360°; otherwise all points',
      rule: '90° ACW: (-y, x)<br/>180°: (-x, -y)<br/>270° ACW: (y, -x)',
    },
    {
      trans: 'Enlargement',
      req: 'Centre of enlargement (a, b), scale factor k',
      cong: 'Similar for k ≠ 0; congruent when |k| = 1',
      orient: 'Preserved if k ≠ 0<br/>Undefined if k = 0 (collapsed figure)',
      invariant: 'Centre if k ≠ 1; all points if k = 1',
      rule: '(a + k(x - a), b + k(y - b))',
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-24 text-[var(--text)]">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-[var(--primary)] uppercase tracking-wider">
            <Table className="w-4 h-4" />
            <span>CSEC Mathematics 2027 Revision</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Transformation Reference Table
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium">
            Side-by-side comparison of the four core transformations, description requirements, and coordinate mapping rules.
          </p>
        </div>
        <button
          onClick={handlePrint}
          className="no-print flex items-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-[var(--primary)] hover:opacity-90 text-white shadow-md transition-all print:hidden"
        >
          <Printer className="w-4 h-4" />
          <span>Print Reference Sheet</span>
        </button>
      </div>

      {/* Horizontally Scrollable Table on mobile screens */}
      <div className="rounded-3xl border border-[var(--border)] overflow-hidden shadow-sm bg-[var(--surface)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)]">
                <th className="p-4 font-black">Transformation</th>
                <th className="p-4 font-black">Information Required</th>
                <th className="p-4 font-black">Congruency / Similarity</th>
                <th className="p-4 font-black">Orientation</th>
                <th className="p-4 font-black">Invariant Points</th>
                <th className="p-4 font-black">Coordinate Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {tableData.map((row, idx) => (
                <tr key={idx} className="hover:bg-[var(--surface-hover)] transition-colors">
                  <td className="p-4 font-black text-[var(--primary)]">{row.trans}</td>
                  <td className="p-4 font-medium"><MathText math={row.req} /></td>
                  <td className="p-4 font-medium">{row.cong}</td>
                  <td className="p-4 font-medium">{row.orient}</td>
                  <td className="p-4 font-medium">{row.invariant}</td>
                  <td className="p-4 font-mono text-xs"><span dangerouslySetInnerHTML={{ __html: row.rule }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Things to Remember in Examination Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
        <h2 className="text-lg font-black text-[var(--primary)] flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <span>Things to Remember in the Examination</span>
        </h2>
        <ul className="space-y-3 text-xs sm:text-sm text-[var(--text)] font-medium">
          <li className="flex items-start space-x-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] mt-2 shrink-0" />
            <span>Always label image vertices using prime notation: <MathText math="A', B', C'" />. In combined transformations, use double prime notation <MathText math="A'', B'', C''" /> for the final figure.</span>
          </li>
          <li className="flex items-start space-x-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] mt-2 shrink-0" />
            <span>For translations, write column vectors vertically with brackets: <MathText math="\begin{pmatrix} a \\ b \end{pmatrix}" />. Never write vectors as coordinate pairs.</span>
          </li>
          <li className="flex items-start space-x-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] mt-2 shrink-0" />
            <span>When describing a reflection fully, state the complete equation of the mirror line (e.g., <MathText math="y = x" />, <MathText math="x = 2" />).</span>
          </li>
          <li className="flex items-start space-x-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] mt-2 shrink-0" />
            <span>When describing a rotation fully, you must state three parameters: the centre <MathText math="(h, k)" />, the angle (e.g., <MathText math="90^\circ" />), and the direction (clockwise or anticlockwise).</span>
          </li>
          <li className="flex items-start space-x-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] mt-2 shrink-0" />
            <span>When describing an enlargement fully, you must state both the centre of enlargement and the scale factor <MathText math="k" />. Recall that area scales by <MathText math="k^2" />.</span>
          </li>
        </ul>
      </div>
    </div>
  );
};
