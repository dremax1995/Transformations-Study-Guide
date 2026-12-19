/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';

/**
 * Converts inline LaTeX / mathematical notation into clear spoken English
 * suitable for offline Web Speech API narration.
 */
export function mathToSpeechText(rawText: string): string {
  if (!rawText) return '';

  return rawText
    // Column vectors: \begin{pmatrix} a \\ b \end{pmatrix} -> "column vector a, b"
    .replace(
      /\\begin\{pmatrix\}\s*([^\\]+?)\s*\\\\\s*([^}]+?)\s*\\end\{pmatrix\}/g,
      (_match, top: string, bottom: string) => `column vector ${top.trim()}, ${bottom.trim()}`
    )
    // Fractions: \frac{a}{b} -> "a over b"
    .replace(
      /\\frac\{([^{}]+)\}\{([^{}]+)\}/g,
      (_match, num: string, den: string) => `${num.trim()} over ${den.trim()}`
    )
    // Absolute value |k| -> "magnitude of k"
    .replace(/\|([^|]+)\|/g, 'absolute value of $1')
    // \vec{CA'} -> "vector CA prime"
    .replace(/\\vec\{([^}]+)\}/g, (_match, body: string) => `vector ${body}`)
    // \text{...} -> plain inner text
    .replace(/\\text\{([^}]*)\}/g, '$1')
    // Common math symbols
    .replace(/\\longrightarrow|\\implies|->|→/g, ' maps to ')
    .replace(/\\iff/g, ' if and only if ')
    .replace(/\\perp/g, ' is perpendicular to ')
    .replace(/\\angle/g, ' angle ')
    .replace(/\\triangle/g, ' triangle ')
    .replace(/\\cdot/g, ' times ')
    .replace(/\\times|×/g, ' times ')
    .replace(/\\div|÷/g, ' divided by ')
    .replace(/\\pm|±/g, ' plus or minus ')
    .replace(/\\quad|\\qquad/g, ', ')
    .replace(/\\le|≤/g, ' is less than or equal to ')
    .replace(/\\ge|≥/g, ' is greater than or equal to ')
    .replace(/\\in/g, ' is in ')
    .replace(/\^\{\\circ\}|°/g, ' degrees')
    .replace(/\^2|²/g, ' squared')
    .replace(/−/g, ' minus ')
    .replace(/=/g, ' equals ')
    .replace(/</g, ' is less than ')
    .replace(/>/g, ' is greater than ')
    // Primes: A'' / A′′ -> A double prime, A' / A′ -> A prime
    .replace(/([A-Za-z0-9)])(?:'{2}|′{2})/g, '$1 double prime')
    .replace(/([A-Za-z0-9)])(?:'|′)/g, '$1 prime')
    // Signed numbers like -3 -> negative 3 (avoid hyphenated words)
    .replace(/(^|[\s(,=])-(\d+(?:\.\d+)?)/g, '$1negative $2')
    .replace(/([a-zA-Z])\s*-\s*([a-zA-Z])/g, '$1 minus $2')
    .replace(/ᵀ/g, '')
    // Strip remaining LaTeX delimiters and macros cleanly
    .replace(/\$/g, '')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech synthesis cancellation quirks
  }
}

export function speakText(
  rawText: string,
  callbacks?: { onEnd?: () => void; onError?: () => void; rate?: number }
): boolean {
  if (!isSpeechSupported()) return false;
  stopSpeech();
  const spoken = mathToSpeechText(rawText);
  if (!spoken) return false;

  try {
    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.lang = 'en-GB';
    utterance.rate = callbacks?.rate ?? 0.96;
    utterance.onend = () => callbacks?.onEnd?.();
    utterance.onerror = () => callbacks?.onError?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    callbacks?.onError?.();
    return false;
  }
}

export function useSpeechNarration(resetKey?: string) {
  const [activeClipId, setActiveClipId] = useState<string | null>(null);
  const supported = isSpeechSupported();

  useEffect(() => {
    stopSpeech();
    setActiveClipId(null);
    return () => {
      stopSpeech();
    };
  }, [resetKey]);

  const toggleSpeech = useCallback(
    (clipId: string, rawText: string) => {
      if (!supported) return;

      if (activeClipId === clipId) {
        stopSpeech();
        setActiveClipId(null);
        return;
      }

      stopSpeech();
      const started = speakText(rawText, {
        onEnd: () => setActiveClipId(current => (current === clipId ? null : current)),
        onError: () => setActiveClipId(current => (current === clipId ? null : current)),
      });
      setActiveClipId(started ? clipId : null);
    },
    [activeClipId, supported]
  );

  const stopActiveSpeech = useCallback(() => {
    stopSpeech();
    setActiveClipId(null);
  }, []);

  return { activeClipId, isSupported: supported, toggleSpeech, stopActiveSpeech };
}
