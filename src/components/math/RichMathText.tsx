/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MathText } from './MathText';

interface RichMathTextProps {
  text: string;
  formatBarePairs?: boolean;
  className?: string;
}

/**
 * Renders prose containing inline `$...$` LaTeX fragments via KaTeX,
 * and also converts any legacy horizontal vector notation like `vector (3, 4)`
 * or `(-5, 3)ᵀ` into stacked column vectors.
 */
const renderPlainSegment = (segment: string, formatBarePairs: boolean, keyPrefix: string): React.ReactNode => {
  const pattern = formatBarePairs
    ? /\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)(?:ᵀ)?/g
    : /(?:(\(\s*[a-zA-Z0-9+-]+\s*,\s*[a-zA-Z0-9+-]+\s*\))ᵀ|\b((?:(?:translation|inverse|forward|reverse|column)\s+)?vector)\s*(?:(?:is|=|by|of|:)\s*)?\(\s*([a-zA-Z0-9+-]+(?:\.\d+)?)\s*,\s*([a-zA-Z0-9+-]+(?:\.\d+)?)\s*\)(?:ᵀ)?)/gi;

  const pieces: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(segment)) !== null) {
    if (match.index > lastIndex) {
      pieces.push(segment.slice(lastIndex, match.index));
    }

    if (formatBarePairs) {
      const vectorMath = `\\begin{pmatrix} ${match[1]} \\\\ ${match[2]} \\end{pmatrix}`;
      pieces.push(<MathText key={`${keyPrefix}-v-${key++}`} math={vectorMath} />);
    } else if (match[1]) {
      const inner = match[1].replace(/[()]/g, '').split(',').map(s => s.trim());
      const vectorMath = `\\begin{pmatrix} ${inner[0]} \\\\ ${inner[1]} \\end{pmatrix}`;
      pieces.push(<MathText key={`${keyPrefix}-v-${key++}`} math={vectorMath} />);
    } else {
      const prefix = match[2];
      const x = match[3];
      const y = match[4];
      const vectorMath = `\\begin{pmatrix} ${x} \\\\ ${y} \\end{pmatrix}`;
      pieces.push(`${prefix} `);
      pieces.push(<MathText key={`${keyPrefix}-v-${key++}`} math={vectorMath} />);
    }

    lastIndex = match.index + match[0].length;
  }

  if (key === 0) return segment;
  if (lastIndex < segment.length) {
    pieces.push(segment.slice(lastIndex));
  }
  return <>{pieces}</>;
};

const renderBoldAndVectors = (segment: string, formatBarePairs: boolean, keyPrefix: string): React.ReactNode => {
  const boldParts = segment.split(/(\*\*[^*]+\*\*)/g);
  return boldParts.map((bp, bIdx) => {
    if (bp.startsWith('**') && bp.endsWith('**') && bp.length >= 5) {
      const inner = bp.slice(2, -2);
      return (
        <strong key={`${keyPrefix}-b-${bIdx}`} className="font-black text-[var(--text)]">
          {renderPlainSegment(inner, formatBarePairs, `${keyPrefix}-bi-${bIdx}`)}
        </strong>
      );
    }
    return (
      <React.Fragment key={`${keyPrefix}-p-${bIdx}`}>
        {renderPlainSegment(bp, formatBarePairs, `${keyPrefix}-pi-${bIdx}`)}
      </React.Fragment>
    );
  });
};

export const RichMathText: React.FC<RichMathTextProps> = React.memo(({
  text,
  formatBarePairs = false,
  className,
}) => {
  if (!text) return null;

  const parts = text.split(/(\$[^$]+\$)/g);
  const content = parts.map((part, idx) => {
    if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
      const math = part.slice(1, -1);
      return <MathText key={`m-${idx}`} math={math} />;
    }
    return (
      <React.Fragment key={`t-${idx}`}>
        {renderBoldAndVectors(part, formatBarePairs, `s${idx}`)}
      </React.Fragment>
    );
  });

  return className ? <span className={className}>{content}</span> : <>{content}</>;
});
RichMathText.displayName = 'RichMathText';

