/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Shared Stage 1 Math-to-Speech Normalizer.
 *
 * Used by BOTH:
 *  - the offline Kokoro bulk audio generator (`scripts/generate-audio.mjs`)
 *  - the browser `System Default` Web Speech fallback (`mathSpeechService.ts`)
 *
 * Never passes raw LaTeX, MathML, HTML, or markdown directly to a TTS engine.
 * CSEC syllabus compliance: column vectors are NEVER called matrices.
 */

import katex from 'katex';

export type MathSpeechStyle = 'clearspeak' | 'mathspeak';

export const OPTIMAL_MATH_STYLE: MathSpeechStyle = 'clearspeak';

export interface PronunciationRule {
  pattern: RegExp;
  replacement: string;
}

/**
 * Extensible post-SRE custom pronunciation dictionary (word-boundary, /i).
 * Always wins over raw SRE output.
 */
export const CUSTOM_PRONUNCIATION_RULES: PronunciationRule[] = [
  // Always pronounce CSEC as "see sec" (like "sec" in "second"), never letter-by-letter
  { pattern: /\bCSEC\b/gi, replacement: 'see sec' },
  // Common CSEC transformation shorthand
  { pattern: /\bACW\b/gi, replacement: 'anticlockwise' },
  { pattern: /\bCW\b/gi, replacement: 'clockwise' },
  // Clean up occasional awkward SRE Unicode descriptions
  { pattern: /\bwhite up pointing triangle\b/gi, replacement: 'triangle' },
  { pattern: /\bup tack\b/gi, replacement: 'is perpendicular to' },
  { pattern: /\bis a member of\b/gi, replacement: 'is an element of' },
  { pattern: /\balmost equals\b/gi, replacement: 'is approximately equal to' },
  { pattern: /\bempty\s+(?=d\s+[a-z]\b)/gi, replacement: '' },
  { pattern: /\bempty\s+(?=[A-Z]\s*(?:double\s+)?prime\b)/g, replacement: '' },
  { pattern: /\bapproximately equals\b/gi, replacement: 'is congruent to' },
  { pattern: /\bdouble vertical bar\b/gi, replacement: 'is parallel to' },
  { pattern: /\brightwards arrow\b/gi, replacement: 'maps to' },
  { pattern: /\bright double arrow\b/gi, replacement: 'gives' },
  { pattern: /\bright arrow\b/gi, replacement: 'maps to' },
  { pattern: /\bdy\s*\/\s*dx\b/gi, replacement: 'd y d x' },
  { pattern: /\bd\s+y\s+over\s+d\s+x\b/gi, replacement: 'd y d x' },
  // Prevent duplicated "by column vector, column vector 3, -2" phrasing
  {
    pattern: /\bby\s+(?:the\s+)?(?:column\s+|translation\s+)?vector\s*,?\s*column\s+vector\b/gi,
    replacement: 'by the vector',
  },
  {
    pattern: /\b(?:the\s+)?(?:column\s+|translation\s+)?vector\s*,?\s*column\s+vector\b/gi,
    replacement: 'the vector',
  },
  { pattern: /\bcolumn\s+vector\s*,?\s*column\s+vector\b/gi, replacement: 'column vector' },
  // Space out SRE Mathspeak CamelCase markers so voices read them smoothly
  { pattern: /\bStartStartFraction\b/gi, replacement: 'start outer fraction,' },
  { pattern: /\bEndEndFraction\b/gi, replacement: ', end outer fraction' },
  { pattern: /\bStartFraction\b/gi, replacement: 'start fraction,' },
  { pattern: /\bEndFraction\b/gi, replacement: ', end fraction' },
  { pattern: /\bOverOver\b/gi, replacement: ', over,' },
  { pattern: /\bStartRoot\b/gi, replacement: 'start root,' },
  { pattern: /\bEndRoot\b/gi, replacement: ', end root' },
];

export function applyPronunciationDictionary(
  text: string,
  extraRules: PronunciationRule[] = []
): string {
  let out = text;
  const rules = [...CUSTOM_PRONUNCIATION_RULES, ...extraRules];
  for (const rule of rules) {
    out = out.replace(rule.pattern, rule.replacement);
  }
  return out;
}

// =============================================================================
// Unicode Superscript & Symbol Helpers (for plain-text math like 2ⁿ, x², √(x+1))
// =============================================================================

const UNICODE_SUPERSCRIPT_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  'ⁿ': 'n',
  'ᵐ': 'm',
  'ᵏ': 'k',
  'ˣ': 'x',
  'ʸ': 'y',
  '⁺': ' plus ',
  '⁻': ' minus ',
};

const UNICODE_SUPERSCRIPT_RE = /[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵐᵏˣʸ⁺⁻]+/g;

function expandUnicodeSuperscripts(input: string): string {
  return input.replace(UNICODE_SUPERSCRIPT_RE, match => {
    const mapped = Array.from(match)
      .map(ch => UNICODE_SUPERSCRIPT_MAP[ch] ?? ch)
      .join('')
      .trim()
      .replace(/\s+/g, ' ');
    if (mapped === '2') return ' squared';
    if (mapped === '3') return ' cubed';
    if (mapped === 'minus 1') return ' to the power of negative 1';
    return ` raised to the power of ${mapped}`;
  });
}

// Common English number words only for crisp degree announcements
const KNOWN_ANGLE_WORDS: Record<string, string> = {
  '0': 'zero',
  '30': 'thirty',
  '45': 'forty-five',
  '60': 'sixty',
  '90': 'ninety',
  '120': 'one hundred and twenty',
  '135': 'one hundred and thirty-five',
  '180': 'one hundred and eighty',
  '270': 'two hundred and seventy',
  '360': 'three hundred and sixty',
};

/**
 * Splits uppercase geometric vertex labels (e.g. AB -> "A B", ABC -> "A B C")
 * without disturbing common English words or acronyms like CSEC, ACW, CW, PDF, US.
 */
const RESERVED_ACRONYMS = new Set([
  'CSEC', 'ACW', 'CW', 'PDF', 'PWA', 'SVG', 'URL', 'HTTP', 'HTTPS',
  'US', 'UK', 'ID', 'OK', 'II', 'III', 'IV', 'OR', 'AND', 'NO', 'SO',
  'IS', 'IT', 'IN', 'ON', 'AT', 'TO', 'BY', 'OF', 'IF', 'AS', 'UP', 'GO',
  'DO', 'WE', 'HE', 'ME', 'BE', 'AN', 'AM', 'PM', 'LHS', 'RHS',
]);

function splitGeometryLabels(input: string, aggressive = false): string {
  if (aggressive) {
    return input.replace(/\b([A-Z]{2,4})\b/g, (word: string) => {
      if (RESERVED_ACRONYMS.has(word)) return word;
      return word.split('').join(' ');
    });
  }

  let out = input;
  // Split after geometry keywords: "triangle ABC", "segment AB", "line PQ", "angle XYZ", "side AB"
  out = out.replace(
    /\b(triangle|angle|segment|line|ray|side|length|arc|vector|polygon|quadrilateral|rectangle|square|parallelogram|trapezium|shape)\s+([A-Z]{2,4})\b/gi,
    (_m, kw: string, label: string) => {
      if (label !== label.toUpperCase() || RESERVED_ACRONYMS.has(label)) return `${kw} ${label}`;
      return `${kw} ${label.split('').join(' ')}`;
    }
  );
  // Split geometric labels flanking math comparison symbols: "AB = CD", "PQ ≠ RS", "AB // CD"
  out = out.replace(
    /\b([A-Z]{2,4})\b(?=\s*(?:=|≠|≤|≥|<|>|\\le|\\ge|\\ne|\\perp|\\parallel|\\cong|⊥|∥|≅))/g,
    (label: string) => (RESERVED_ACRONYMS.has(label) ? label : label.split('').join(' '))
  );
  out = out.replace(
    /(?:=|≠|≤|≥|<|>|\\le|\\ge|\\ne|\\perp|\\parallel|\\cong|⊥|∥|≅)\s*\b([A-Z]{2,4})\b/g,
    (m: string, label: string) =>
      RESERVED_ACRONYMS.has(label) ? m : m.replace(label, label.split('').join(' '))
  );
  return out;
}

/**
 * Converts plain numeric/negative fractions (e.g. `3/2`, `-3/2`, `1/4`) to `"over"`
 * while leaving prose slashes like `May/June`, `Play/Pause`, and URLs completely untouched.
 */
function convertPlainFractions(input: string): string {
  // Negative fraction like -3/2
  let out = input.replace(
    /(^|[\s(,=])-\s*(\d+)\s*\/\s*(\d+)(?![A-Za-z0-9/])/g,
    '$1negative $2 over $3'
  );
  // Positive fraction like 3/2 or 1/3 (never match dates like 12/05/2026 or URLs)
  out = out.replace(
    /(?<![A-Za-z0-9/:-])(\d+)\s*\/\s*(\d+)(?![A-Za-z0-9/])/g,
    '$1 over $2'
  );
  return out;
}

/**
 * Converts standalone coordinate pairs like `(3, -2)` to `"the point with coordinates 3, negative 2"`
 * when NOT preceded by vector / function / trig / log / quantity words.
 */
function convertPlainCoordinatePairs(input: string): string {
  return input.replace(
    /(\b(?:vector|column vector|translation|shift|move|by|of|f|g|h|sin|cos|tan|log|ln|root|sqrt|quantity)\s*|[A-Za-z0-9]|\bprime\s*)?\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)/gi,
    (match, prefix: string | undefined, xStr: string, yStr: string) => {
      if (prefix && /\b(?:vector|f|g|h|sin|cos|tan|log|ln|root|sqrt|quantity)\b/i.test(prefix)) {
        return match;
      }
      const xSpoken = xStr.startsWith('-') ? `negative ${xStr.slice(1)}` : xStr;
      const ySpoken = yStr.startsWith('-') ? `negative ${yStr.slice(1)}` : yStr;
      if (prefix && /^[A-Za-z0-9]$/.test(prefix)) {
        return `${prefix} at coordinates ${xSpoken}, ${ySpoken}`;
      }
      if (prefix && /prime\s*$/i.test(prefix)) {
        return `${prefix.trim()} at coordinates ${xSpoken}, ${ySpoken}`;
      }
      if (prefix) {
        return `${prefix}the point with coordinates ${xSpoken}, ${ySpoken}`;
      }
      return `the point with coordinates ${xSpoken}, ${ySpoken}`;
    }
  );
}

// =============================================================================
// Optional Speech Rule Engine (SRE) Loader (works in browser & Node)
// =============================================================================

interface SreModule {
  setupEngine: (options: Record<string, unknown>) => Promise<void>;
  engineReady: () => Promise<void>;
  toSpeech: (mathml: string) => string;
}

type SreLocaleLoader = (locale: string) => Promise<string | Record<string, unknown>>;

let customSreLoaderOverride: SreLocaleLoader | null = null;
let srePromise: Promise<SreModule | null> | null = null;
let sreModuleCached: SreModule | null = null;
let sreActiveDomain: MathSpeechStyle | null = null;

/**
 * Allows tests, Node generator scripts, or custom hosts to supply SRE mathmaps directly.
 */
export function registerSreCustomLoader(loader: SreLocaleLoader | null): void {
  customSreLoaderOverride = loader;
  sreActiveDomain = null;
}

function getSreJsonPath(): string {
  if (typeof window === 'undefined') return './sre-mathmaps';
  try {
    const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? './';
    const cleanBase = base.endsWith('/') ? base : `${base}/`;
    return `${cleanBase}sre-mathmaps`;
  } catch {
    return './sre-mathmaps';
  }
}

function createSafeBrowserLoader(): SreLocaleLoader {
  const basePath = getSreJsonPath();
  return async (locale: string) => {
    const url = `${basePath}/${locale}.json`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch SRE mathmap ${locale} (${res.status})`);
    }
    const contentType = res.headers.get('content-type') ?? '';
    const text = await res.text();
    if (contentType.includes('text/html') || text.trimStart().startsWith('<!')) {
      throw new Error(`Unexpected HTML response for SRE mathmap ${locale}`);
    }
    return JSON.parse(text) as Record<string, unknown>;
  };
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('SRE init timed out')), ms);
    promise.then(
      val => {
        clearTimeout(timer);
        resolve(val);
      },
      err => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function loadSreEngine(style: MathSpeechStyle): Promise<SreModule | null> {
  if (!srePromise) {
    srePromise = (async () => {
      try {
        const mod = (await import('speech-rule-engine')) as unknown as SreModule & {
          default?: SreModule;
        };
        const api: SreModule =
          typeof mod.toSpeech === 'function' ? mod : (mod.default as SreModule);
        if (!api || typeof api.toSpeech !== 'function') return null;
        sreModuleCached = api;
        return api;
      } catch {
        return null;
      }
    })();
  }

  const sre = await srePromise;
  if (!sre) return null;

  if (sreActiveDomain !== style) {
    try {
      const loader = customSreLoaderOverride ?? (typeof window !== 'undefined' ? createSafeBrowserLoader() : null);
      if (!loader) return null;
      const options: Record<string, unknown> = {
        domain: style,
        style: 'default',
        locale: 'en',
        modality: 'speech',
        custom: loader,
      };
      await withTimeout(
        (async () => {
          await sre.setupEngine(options);
          await sre.engineReady();
        })(),
        4500
      );
      sreActiveDomain = style;
    } catch {
      return null;
    }
  }

  return sre;
}

// =============================================================================
// LaTeX → Spoken English Conversion (SRE primary + deterministic fallback)
// =============================================================================

function readBracedGroup(src: string, openIdx: number): { content: string; end: number } | null {
  if (src[openIdx] !== '{') return null;
  let depth = 0;
  for (let i = openIdx; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) {
        return { content: src.slice(openIdx + 1, i), end: i + 1 };
      }
    }
  }
  return null;
}

export function fallbackLatexToSpeech(
  latex: string,
  style: MathSpeechStyle = OPTIMAL_MATH_STYLE
): string {
  let out = latex;

  // Replace column vectors before anything else (CSEC syllabus: NOT matrix transformations)
  out = out.replace(
    /\\begin\{pmatrix\}\s*([^\\]+?)\s*\\\\\s*([^}]+?)\s*\\end\{pmatrix\}/g,
    (_m, top: string, bottom: string) => ` column vector ${top.trim()}, ${bottom.trim()} `
  );

  out = out.replace(/\\(?:,|;|!|:|quad|qquad)/g, ' ');

  const replaceFractions = (input: string): string => {
    let result = input;
    let safety = 0;
    while (safety++ < 12) {
      const idx = result.indexOf('\\frac{');
      if (idx === -1) break;
      const numGrp = readBracedGroup(result, idx + 5);
      if (!numGrp) break;
      let denStart = numGrp.end;
      while (result[denStart] === ' ') denStart++;
      const denGrp = readBracedGroup(result, denStart);
      if (!denGrp) break;

      const spokenNum = replaceFractions(numGrp.content.trim());
      const spokenDen = replaceFractions(denGrp.content.trim());

      let phrase: string;
      if (spokenNum.replace(/\s+/g, '') === 'dy' && spokenDen.replace(/\s+/g, '') === 'dx') {
        phrase = 'd y d x';
      } else if (style === 'mathspeak') {
        phrase = `start fraction ${spokenNum} over ${spokenDen} end fraction`;
      } else {
        const isComplex = /fraction|over|root|squared|cubed|plus|minus/.test(spokenNum + spokenDen);
        phrase = isComplex
          ? `the fraction with numerator ${spokenNum} and denominator ${spokenDen}`
          : `${spokenNum} over ${spokenDen}`;
      }

      result = result.slice(0, idx) + ` ${phrase} ` + result.slice(denGrp.end);
    }
    return result;
  };
  out = replaceFractions(out);

  out = out.replace(/\\sqrt\[3\]\{([^{}]+)\}/g, ' cube root of $1 ');
  out = out.replace(/\\sqrt\[([^\]]+)\]\{([^{}]+)\}/g, ' root index $1 of $2 ');
  out = out.replace(/\\sqrt\{([^{}]+)\}/g, (_m, inner: string) => {
    const trimmed = inner.trim();
    const isCompound = /[+\-−×÷*/]/.test(trimmed);
    return isCompound
      ? ` the square root of the quantity ${trimmed} `
      : ` the square root of ${trimmed} `;
  });

  out = out.replace(
    /\\int_\{?([^}\s^]+)\}?\^\{?([^}\s]+)\}?/g,
    ' integral from $1 to $2 of, '
  );
  out = out.replace(/\\int\b/g, ' integral of, ');
  out = out.replace(
    /\\sum_\{?([^}\s^]+)\}?\^\{?([^}\s]+)\}?/g,
    ' summation from $1 to $2 of, '
  );
  out = out.replace(/\\sum\b/g, ' summation of, ');

  out = out.replace(/\\log_\{?([^}\s(]+)\}?\s*/g, ' log base $1 of ');
  out = out.replace(/\\ln\b/g, ' natural log of ');
  out = out.replace(/\\sin\^2\b/g, ' sine squared ');
  out = out.replace(/\\cos\^2\b/g, ' cosine squared ');
  out = out.replace(/\\tan\^2\b/g, ' tangent squared ');
  out = out.replace(/\\sin\b/g, ' sine ');
  out = out.replace(/\\cos\b/g, ' cosine ');
  out = out.replace(/\\tan\b/g, ' tangent ');

  out = out.replace(/\\widehat\{([^}]+)\}/g, ' arc $1 ');
  out = out.replace(/\\overset\{\\frown\}\{([^}]+)\}/g, ' arc $1 ');
  out = out.replace(/\\vec\{([^}]+)\}/g, ' vector $1 ');
  out = out.replace(/\\text\{([^}]*)\}/g, ' $1 ');

  // Split uppercase geometric segment names in math mode before converting symbols
  out = splitGeometryLabels(out, true);

  const symbolReplacements: [RegExp, string][] = [
    [/\\longrightarrow|\\implies|->|→/g, ' maps to '],
    [/\\iff/g, ' if and only if '],
    [/\\perp|⊥/g, ' is perpendicular to '],
    [/\\parallel|∥/g, ' is parallel to '],
    [/\\cong|≅/g, ' is congruent to '],
    [/\\approx|≈/g, ' is approximately equal to '],
    [/\\angle|∠/g, ' angle '],
    [/\\triangle|△/g, ' triangle '],
    [/\\cup|∪/g, ' union '],
    [/\\cap|∩/g, ' intersection '],
    [/\\subseteq|⊆/g, ' is a subset of or equal to '],
    [/\\subset|⊂/g, ' is a subset of '],
    [/\\notin|∉/g, ' is not an element of '],
    [/\\in\b|∈/g, ' is an element of '],
    [/\\theta\b|θ/g, ' theta '],
    [/\\phi\b|\\varphi\b|φ/g, ' phi '],
    [/\\alpha\b|α/g, ' alpha '],
    [/\\beta\b|β/g, ' beta '],
    [/\\pi\b|π/g, ' pi '],
    [/\\sigma\b|σ/g, ' sigma '],
    [/\\delta\b|δ/g, ' delta '],
    [/\\Delta\b|Δ/g, ' delta '],
    [/\\cdot|\\times|×/g, ' times '],
    [/\\div|÷/g, ' divided by '],
    [/\\pm|±/g, ' plus or minus '],
    [/\\le|≤/g, ', is less than or equal to, '],
    [/\\ge|≥/g, ', is greater than or equal to, '],
    [/\\ne|≠/g, ', is not equal to, '],
    [/\^\{\\circ\}|°/g, ' degrees '],
    [/\^2|²/g, ' squared '],
    [/\^3|³/g, ' cubed '],
    [/\^\{([^{}]+)\}/g, ' raised to the power of $1 '],
    [/\^([a-zA-Z0-9])/g, ' raised to the power of $1 '],
    [/\|([^|]+)\|/g, ' absolute value of $1 '],
    [/=/g, ', equals, '],
    [/</g, ', is less than, '],
    [/>/g, ', is greater than, '],
    [/\+/g, ' plus '],
    [/−/g, ' minus '],
  ];

  for (const [re, rep] of symbolReplacements) {
    out = out.replace(re, rep);
  }

  out = expandUnicodeSuperscripts(out);
  out = convertPlainFractions(out);

  out = out.replace(/([A-Za-z0-9)])(?:'{2}|′{2})/g, '$1 double prime');
  out = out.replace(/([A-Za-z0-9)])(?:'|′)/g, '$1 prime');

  out = out.replace(/(^|[\s(,=])-(\d+(?:\.\d+)?)/g, '$1negative $2');
  out = out.replace(/([a-zA-Z0-9)\]])\s*-\s*([a-zA-Z0-9([]+)/g, '$1 minus $2');

  out = out.replace(/\b([fgh])\(([a-zA-Z])\)/g, '$1 of $2');

  if (style === 'mathspeak') {
    out = out.replace(/\(/g, ' open parenthesis ').replace(/\)/g, ' close parenthesis ');
  } else {
    out = out.replace(/[()]/g, ' ');
  }

  out = out.replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}]/g, ' ');
  return out;
}

function preprocessLatexForSre(latex: string): string {
  return splitGeometryLabels(
    latex
      .replace(/\\(?:,|;|!|:)/g, ' ')
      // Convert degree notation BEFORE SRE (otherwise SRE reads ^\circ as "raised to the composed with power")
      .replace(
        /(\d+(?:\.\d+)?)\s*\^\s*(?:\{\\circ\}|\\circ)/g,
        (_m, n: string) => `\\text{${KNOWN_ANGLE_WORDS[n] ?? n} degrees}`
      )
      .replace(/\^\s*(?:\{\\circ\}|\\circ)/g, '\\text{ degrees}')
      .replace(/\\widehat\{([^}]+)\}/g, '\\text{arc } $1')
      .replace(/\\overset\{\\frown\}\{([^}]+)\}/g, '\\text{arc } $1')
      .replace(/\\vec\{([^}]+)\}/g, '\\text{vector } $1')
      .replace(/\\triangle\b/g, '\\text{triangle } ')
      .replace(/\\perp\b/g, '\\text{ is perpendicular to } ')
      .replace(/\\parallel\b/g, '\\text{ is parallel to } ')
      .replace(/\\cong\b/g, '\\text{ is congruent to } ')
      .replace(/\\approx\b/g, '\\text{ is approximately equal to } ')
      .replace(/\\implies\b/g, '\\text{ gives } ')
      .replace(/\\longrightarrow\b/g, '\\text{ maps to } ')
      .replace(/\\iff\b/g, '\\text{ if and only if } ')
      .replace(/\\begin\{cases\}/g, '\\text{piecewise: } \\begin{cases}')
      .replace(/\\\\/g, ', \\\\ '),
    false
  );
}

function addNaturalPauses(text: string): string {
  return text
    .replace(/\s*,\s*equals\s*,\s*/gi, ', equals, ')
    .replace(
      /(?<!,)\s+\b(equals|is less than or equal to|is greater than or equal to|is not equal to)\b\s+/gi,
      ', $1, '
    )
    .replace(/(?<!,)\s+\b(integral from|integral of|summation from|piecewise:)\b/gi, ', $1')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/\s+,/g, ',')
    .replace(/,\s*\./g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

function renderLatexToMathml(latex: string): string | null {
  try {
    const rendered = katex.renderToString(latex, {
      output: 'mathml',
      throwOnError: false,
      strict: false,
    });
    const match = rendered.match(/<math[\s\S]*?<\/math>/);
    return match ? match[0] : null;
  } catch {
    return null;
  }
}

interface TextSegment {
  type: 'text' | 'math';
  value: string;
}

const MATH_DELIMITER_RE = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$)/g;

function splitMixedSegments(raw: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let lastIdx = 0;
  MATH_DELIMITER_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = MATH_DELIMITER_RE.exec(raw)) !== null) {
    if (match.index > lastIdx) {
      segments.push({ type: 'text', value: raw.slice(lastIdx, match.index) });
    }
    const token = match[0];
    let inner = token;
    if (token.startsWith('$$') && token.endsWith('$$')) inner = token.slice(2, -2);
    else if (token.startsWith('\\[') && token.endsWith('\\]')) inner = token.slice(2, -2);
    else if (token.startsWith('\\(') && token.endsWith('\\)')) inner = token.slice(2, -2);
    else if (token.startsWith('$') && token.endsWith('$')) inner = token.slice(1, -1);

    segments.push({ type: 'math', value: inner.trim() });
    lastIdx = match.index + token.length;
  }

  if (lastIdx < raw.length) {
    segments.push({ type: 'text', value: raw.slice(lastIdx) });
  }
  return segments;
}

function hasRawLatex(text: string): boolean {
  return /\\(?:begin|frac|sqrt|int|sum|log|ln|sin|cos|tan|theta|phi|alpha|beta|pi|sigma|delta|cup|cap|subset|in|perp|parallel|cong|approx|angle|triangle|vec|widehat|text|cdot|times|div|pm|le|ge|ne|longrightarrow|implies|iff)\b/.test(
    text
  );
}

function normalizePlainTextSegment(raw: string): string {
  let out = raw;

  // Strip simple HTML tags so markup is never read aloud
  out = out.replace(/<[^>]+>/g, ' ');

  // Geometry labels like AB = CD
  out = splitGeometryLabels(out, false);

  // Square roots in plain text: √(x+1), √x
  out = out.replace(/√\s*\(([^)]+)\)/g, ' the square root of the quantity $1 ');
  out = out.replace(/√\s*([a-zA-Z0-9]+)/g, ' the square root of $1 ');

  // Degrees: 180° -> 180 degrees
  out = out.replace(/(\d+(?:\.\d+)?)\s*°/g, (_m, n: string) => `${KNOWN_ANGLE_WORDS[n] ?? n} degrees`);

  // Unicode superscripts: x², x³, 2ⁿ
  out = expandUnicodeSuperscripts(out);

  // Caret powers in plain text: x^2, x^3, 2^n
  out = out.replace(/\^2\b/g, ' squared');
  out = out.replace(/\^3\b/g, ' cubed');
  out = out.replace(/\^\{([^}]+)\}/g, ' raised to the power of $1');
  out = out.replace(/\^([a-zA-Z0-9])/g, ' raised to the power of $1');

  // Primes BEFORE coordinate/operator spacing — protect English contractions like don't, it's, shape's
  out = out.replace(/([A-Za-z0-9)])(?:′{2}|'{2}(?![a-z]))/g, '$1 double prime');
  out = out.replace(/([A-Za-z0-9)])(?:′|'(?![a-z]))/g, '$1 prime');

  // Coordinate pairs like (3, -2) when NOT preceded by vector / function words
  out = convertPlainCoordinatePairs(out);

  // Fractions like 3/2 and -3/2 (never "slash")
  out = convertPlainFractions(out);

  // Operators & comparison symbols
  out = out
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/÷/g, ' divided by ')
    .replace(/×/g, ' times ')
    .replace(/±/g, ' plus or minus ')
    .replace(/≠/g, ', is not equal to, ')
    .replace(/≤/g, ', is less than or equal to, ')
    .replace(/≥/g, ', is greater than or equal to, ')
    .replace(/=/g, ', equals, ')
    .replace(/→|->/g, ' maps to ')
    .replace(/⊥/g, ' is perpendicular to ')
    .replace(/∥/g, ' is parallel to ')
    .replace(/≅/g, ' is congruent to ')
    .replace(/≈/g, ' is approximately equal to ')
    .replace(/\+/g, ' plus ')
    .replace(/−/g, ' minus ')
    .replace(/(^|[\s(,=])-(\d+(?:\.\d+)?)/g, '$1negative $2');

  return out;
}

function convertMathWithSre(
  latex: string,
  sre: SreModule | null,
  style: MathSpeechStyle
): string {
  // Always handle pure column vectors deterministically so SRE never reads them as matrices
  if (/^\\begin\{pmatrix\}\s*([^\\]+?)\s*\\\\\s*([^}]+?)\s*\\end\{pmatrix\}$/.test(latex.trim())) {
    return fallbackLatexToSpeech(latex, style);
  }

  const sanitized = latex.replace(
    /\\begin\{pmatrix\}\s*([^\\]+?)\s*\\\\\s*([^}]+?)\s*\\end\{pmatrix\}/g,
    (_m, top: string, bottom: string) => `\\text{column vector ${top.trim()}, ${bottom.trim()}}`
  );

  // Preserve compound square root phrasing clearly ("the square root of the quantity ...")
  if (/^\\sqrt\{[^}]*[+\-−×÷*/][^}]*\}$/.test(sanitized.trim())) {
    return fallbackLatexToSpeech(latex, style);
  }

  if (sre) {
    const mathml = renderLatexToMathml(preprocessLatexForSre(sanitized));
    if (mathml) {
      try {
        const spoken = sre.toSpeech(mathml);
        if (spoken && spoken.trim()) {
          return spoken.replace(/\u20d7/g, '');
        }
      } catch {
        // Fall through to deterministic converter
      }
    }
  }

  return fallbackLatexToSpeech(latex, style);
}

function finalizeSpokenText(raw: string): string {
  let out = raw
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\\(?:,|;|!|:|quad|qquad)/g, ' ')
    .replace(/—/g, ', ')
    .replace(/ᵀ/g, '')
    .replace(/\$/g, '')
    .replace(/[<>]/g, ' ')
    // Smooth SRE "open paren ... close paren" coordinate pairs and stray degree fallback
    .replace(/\b([A-Z](?:\s+(?:double\s+)?prime)?)\s+of\s+open paren\s+([^)]+?)\s+comma\s+([^)]+?)\s+close paren\b/gi, '$1 at coordinates $2, $3')
    .replace(/\bopen paren\s+([^)]+?)\s+comma\s+([^)]+?)\s+close paren\b/gi, '$1, $2')
    .replace(/\bopen paren\s+(-?\d+(?:\.\d+)?|negative \d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?|negative \d+(?:\.\d+)?)\s+close paren\b/gi, '$1, $2')
    .replace(/\bopen paren\s+([^)]+?)\s+close paren\s+squared\b/gi, 'the quantity $1, all squared')
    .replace(/\bopen paren\s+([^)]+?)\s+close paren\s+cubed\b/gi, 'the quantity $1, all cubed')
    .replace(/\bopen paren\s+([^)]+?)\s+close paren\b/gi, '$1')
    .replace(/\bcomma\b/gi, ',')
    .replace(/\braised to the composed with power\b/gi, 'degrees')
    .replace(/\s+/g, ' ')
    .trim();

  out = applyPronunciationDictionary(out);
  out = addNaturalPauses(out);

  return out
    .replace(/\.{2,}/g, '.')
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/\s*&\s*/g, ' and ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function normalizeMathToSpeech(
  rawText: string,
  style: MathSpeechStyle = OPTIMAL_MATH_STYLE
): Promise<string> {
  if (!rawText) return '';
  const sre = await loadSreEngine(style);
  const segments = splitMixedSegments(rawText);

  const parts = segments.map(seg => {
    if (seg.type === 'math') {
      return ` ${convertMathWithSre(seg.value, sre, style)} `;
    }
    if (hasRawLatex(seg.value)) {
      return ` ${fallbackLatexToSpeech(seg.value, style)} `;
    }
    return normalizePlainTextSegment(seg.value);
  });

  return finalizeSpokenText(parts.join(' '));
}

export function normalizeMathToSpeechSync(
  rawText: string,
  style: MathSpeechStyle = OPTIMAL_MATH_STYLE
): string {
  if (!rawText) return '';
  const sre = sreActiveDomain === style ? sreModuleCached : null;
  const segments = splitMixedSegments(rawText);

  const parts = segments.map(seg => {
    if (seg.type === 'math') {
      return ` ${convertMathWithSre(seg.value, sre, style)} `;
    }
    if (hasRawLatex(seg.value)) {
      return ` ${fallbackLatexToSpeech(seg.value, style)} `;
    }
    return normalizePlainTextSegment(seg.value);
  });

  return finalizeSpokenText(parts.join(' '));
}

/**
 * TTS-engine pronunciation polish applied right before sending normalized text
 * to Kokoro-82M or `window.speechSynthesis`.
 *
 * In English phonemizers (including espeak-ng), standalone "A prime" is read as
 * the weak indefinite article /ɐ/ ("uh prime"). Hyphenating uppercase vertex
 * labels to "A-prime" / "A-double-prime" forces the letter name /ˈeɪ/ ("AY prime"),
 * while leaving lowercase prose like "a prime symbol" completely natural.
 */
export function prepareTextForTts(normalizedText: string): string {
  if (!normalizedText) return '';
  return normalizedText
    .replace(/\bA\s+double\s+prime\b/g, 'A-double-prime')
    .replace(/\bA\s+prime\b/g, 'A-prime')
    .replace(/\bA\s+A-prime\b/g, 'A, A-prime')
    .replace(/\bA\s+(maps to|to|and|is|at|equals)\b/g, 'A, $1')
    .replace(/,\s*,+/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

