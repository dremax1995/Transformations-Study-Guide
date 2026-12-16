/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MathText } from '../math/MathText';
import { Table, Printer, Sparkles } from 'lucide-react';

export const ReferenceTable: React.FC = () => {
  const handlePrint = () => window.print();

  const tableData = [
    {
      transformation: 'Translation',
      include: 'Translation vector, written as a column.',
      shape: 'Same size and shape. It slides without turning or flipping.',
      rule: String.raw\`\\begin{pmatrix}x'\\\\y'\\end{pmatrix}=\\begin{pmatrix}x+a\\\\y+b\\end{pmatrix}\`,
    },
    {
      transformation: 'Reflection',
      include: 'Mirror line, such as x = 2 or y = -x.',
      shape: 'Same size and shape. It flips across the mirror line.',
      rule: String.raw\`\\begin{aligned}\\text{x-axis: }&(x,-y)\\\\\\text{y-axis: }&(-x,y)\\\\\\text{line }y=x:\ &(y,x)\\end{aligned}\`,
    },
    {
      transformation: 'Rotation',
      include: 'Centre, angle and direction.',
      shape: 'Same size and shape. It turns around a centre.',
      rule: String.raw\`\\begin{aligned}90^\\circ\\text{ ACW: }&(-y,x)\\\\180^\\circ:\ &(-x,-y)\\\\270^\\circ\\text{ ACW: }&(y,-x)\\end{aligned}\`,
    },
    {
      transformation: 'Enlargement',
      include: 'Centre and signed scale factor k.',
      shape: 'Same shape. Lengths are multiplied by |k|; area is multiplied by k².',
      rule: String.raw\`\\bigl(a+k(x-a),\\ b+k(y-b)\\bigr)\`,
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-24 text-[var(--text)]">
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-[var(--primary)] uppercase tracking-wider">
            <Table className="w-4 h-4" />
            <span>CSEC Mathematics</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">Transformation Reference Table</h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium">
            A quick guide to what each transformation does and what to include in its description.
          </p>
        </div>
        <button onClick={handlePrint} className="no-print flex items-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-[var(--primary)] hover:opacity-90 text-white shadow-md transition-all print:hidden">
          <Printer className="w-4 h-4" />
          <span>Print this guide</span>
        </button>
      </div>

      <div className="rounded-3xl border border-[var(--border)] overflow-hidden shadow-sm bg-[var(--surface)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)]">
                <th className="p-4 font-black">Transformation</th>
                <th className="p-4 font-black">What to include</th>
                <th className="p-4 font-black">What happens to the shape</th>
                <th className="p-4 font-black">Coordinate rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {tableData.map(row => (
                <tr key={row.transformation} className="hover:bg-[var(--surface-hover)] transition-colors align-top">
                  <td className="p-4 font-black text-[var(--primary)]">{row.transformation}</td>
                  <td className="p-4 font-medium">{row.include}</td>
                  <td className="p-4 font-medium">{row.shape}</td>
                  <td className="p-4 font-mono text-xs"><MathText math={row.rule} display /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
        <h2 className="text-lg font-black text-[var(--primary)] flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <span>Quick reminders</span>
        </h2>
        <ul className="space-y-3 text-xs sm:text-sm text-[var(--text)] font-medium">
          <li>Write a translation vector vertically, with the x-change on top and y-change below.</li>
          <li>For a reflection, name the mirror line.</li>
          <li>For a rotation, state the centre, angle and direction.</li>
          <li>For an enlargement, state the centre and signed scale factor. A negative scale factor puts the image on the opposite side of the centre.</li>
          <li>Use the labels given in the question for the object and image.</li>
        </ul>
      </div>
    </div>
  );
};
