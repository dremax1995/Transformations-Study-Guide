/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathTextProps {
  math: string;
  display?: boolean;
  className?: string;
}

export const MathText: React.FC<MathTextProps> = ({ math, display = false, className = '' }) => {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      try {
        katex.render(math, containerRef.current, {
          displayMode: display,
          throwOnError: false,
        });
      } catch (e) {
        console.error('KaTeX rendering error:', e);
        if (containerRef.current) {
          containerRef.current.textContent = math;
        }
      }
    }
  }, [math, display]);

  return <span ref={containerRef} className={`inline-block ${className}`} />;
};
