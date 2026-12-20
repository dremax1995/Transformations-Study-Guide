/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  math: string;
  display?: boolean;
  className?: string;
}

const KATEX_CACHE_LIMIT = 800;
const katexHtmlCache = new Map<string, string>();

function renderKatexCached(math: string, display: boolean): string {
  const key = `${display ? '1' : '0'}:${math}`;
  const cached = katexHtmlCache.get(key);
  if (cached !== undefined) return cached;

  let html: string;
  try {
    html = katex.renderToString(math, {
      displayMode: display,
      throwOnError: false,
    });
  } catch (e) {
    console.error('KaTeX rendering error:', e);
    html = math
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  if (katexHtmlCache.size >= KATEX_CACHE_LIMIT) {
    const oldestKey = katexHtmlCache.keys().next().value;
    if (oldestKey !== undefined) katexHtmlCache.delete(oldestKey);
  }
  katexHtmlCache.set(key, html);
  return html;
}

export const MathText: React.FC<MathTextProps> = React.memo(({ math, display = false, className = '' }) => {
  const html = useMemo(() => renderKatexCached(math, display), [math, display]);

  return (
    <span
      className={`inline-block ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});
MathText.displayName = 'MathText';

