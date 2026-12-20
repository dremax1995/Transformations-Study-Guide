import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, beforeAll, beforeEach } from 'vitest';
import {
  applyPronunciationDictionary,
  getMathSpeechPreferences,
  normalizeMathToSpeech,
  normalizeMathToSpeechSync,
  registerSreCustomLoader,
} from './mathSpeechService';

describe('mathSpeechService — Stage 1 Math-to-Speech Normalization', () => {
  beforeAll(() => {
    registerSreCustomLoader(async (locale: string) => {
      const filePath = path.resolve(process.cwd(), 'public/sre-mathmaps', `${locale}.json`);
      return JSON.parse(fs.readFileSync(filePath, 'utf8')) as Record<string, unknown>;
    });
  });

  beforeEach(() => {
    localStorage.clear();
  });

  it('distinguishes (x+4)^2/2 from sqrt(x+4)/2 cleanly', async () => {
    const squared = await normalizeMathToSpeech('$\\frac{(x + 4)^2}{2}$', 'clearspeak');
    const rooted = await normalizeMathToSpeech('$\\frac{\\sqrt{x + 4}}{2}$', 'clearspeak');

    expect(squared.toLowerCase()).toContain('squared');
    expect(squared.toLowerCase()).toContain('2');
    expect(rooted.toLowerCase()).toContain('square root');
    expect(rooted.toLowerCase()).not.toContain('squared');
    expect(squared).not.toBe(rooted);
  });

  it('handles nested fractions differently in clearspeak vs mathspeak', async () => {
    const expr = '$\\frac{\\frac{1}{x} + 2}{x - 3}$';
    const clear = await normalizeMathToSpeech(expr, 'clearspeak');
    const exact = await normalizeMathToSpeech(expr, 'mathspeak');

    expect(clear.toLowerCase()).toContain('numerator');
    expect(clear.toLowerCase()).toContain('denominator');
    expect(exact.toLowerCase()).toContain('fraction');
    expect(exact.toLowerCase()).toContain('end fraction');
  });

  it('pronounces dy/dx, sin^2(x), log_2(x), and cube root accurately', async () => {
    const deriv = await normalizeMathToSpeech('Find $\\frac{dy}{dx}$ and check dy/dx.', 'clearspeak');
    expect(deriv.toLowerCase()).toContain('d y d x');

    const trig = await normalizeMathToSpeech('$\\sin^2(x)$', 'clearspeak');
    expect(trig.toLowerCase()).toContain('sine squared');

    const log = await normalizeMathToSpeech('$\\log_2(x)$', 'clearspeak');
    expect(log.toLowerCase()).toContain('log base 2 of x');

    const cube = await normalizeMathToSpeech('$\\sqrt[3]{x}$', 'clearspeak');
    expect(cube.toLowerCase()).toContain('cube root of x');
  });

  it('pronounces set notation and geometry symbols cleanly', async () => {
    const sets = await normalizeMathToSpeech('$x \\in A \\cup B$, $A \\cap B$, $A \\subset B$', 'clearspeak');
    expect(sets.toLowerCase()).toContain('element of');
    expect(sets.toLowerCase()).toContain('union');
    expect(sets.toLowerCase()).toContain('intersection');
    expect(sets.toLowerCase()).toContain('subset of');

    const geom = await normalizeMathToSpeech(
      '$\\triangle ABC \\perp DE$, $\\angle ABC$, $\\vec{u}$, $\\widehat{AB}$',
      'clearspeak'
    );
    expect(geom.toLowerCase()).toContain('triangle');
    expect(geom.toLowerCase()).not.toContain('white up pointing');
    expect(geom.toLowerCase()).toContain('perpendicular');
    expect(geom.toLowerCase()).toContain('angle');
    expect(geom.toLowerCase()).toContain('vector u');
    expect(geom.toLowerCase()).toContain('arc');
  });

  it('keeps CSEC column vectors as column vectors (never matrices) and preserves primes', async () => {
    const text = "Translate $A'$ by $\\begin{pmatrix} -3 \\\\ 4 \\end{pmatrix}$ and check $\\frac{6}{3}$.";
    const spoken = await normalizeMathToSpeech(text, 'clearspeak');
    expect(spoken).toContain('A prime');
    expect(spoken.toLowerCase()).toContain('column vector negative 3, 4');
    expect(spoken.toLowerCase()).not.toContain('matrix');

    const syncSpoken = normalizeMathToSpeechSync(
      "Translate A' by \\begin{pmatrix} -3 \\\\ 4 \\end{pmatrix} and check \\frac{6}{3}."
    );
    expect(syncSpoken).toContain('A prime');
    expect(syncSpoken).toContain('column vector negative 3, 4');
    expect(syncSpoken).toContain('6 over 3');

    const deduped = await normalizeMathToSpeech(
      "Translate $A'$ by column vector $\\begin{pmatrix} 3 \\\\ -2 \\end{pmatrix}$.",
      'clearspeak'
    );
    expect(deduped.toLowerCase()).toContain('by the vector 3, negative 2');
    expect(deduped.toLowerCase()).not.toContain('column vector, column vector');
    expect(deduped.toLowerCase()).not.toContain('column vector column vector');

    const deduped2 = await normalizeMathToSpeech(
      "Translate $A'$ by the vector $\\begin{pmatrix} 3 \\\\ -2 \\end{pmatrix}$.",
      'clearspeak'
    );
    expect(deduped2.toLowerCase()).toContain('by the vector 3, negative 2');
    expect(deduped2.toLowerCase()).not.toContain('column vector');
  });

  it('always maps CSEC to "see sec" using word-boundary, case-insensitive matching', async () => {
    const sentence = await normalizeMathToSpeech(
      'Prepare for the CSEC Mathematics exam with csec past papers.',
      'clearspeak'
    );
    expect(sentence.toLowerCase()).toContain('see sec mathematics');
    expect(sentence.toLowerCase()).toContain('see sec past papers');
    expect(sentence.toLowerCase()).not.toMatch(/\bcsec\b/);

    // Must not match inside a larger word
    expect(applyPronunciationDictionary('ACSEC word')).toBe('ACSEC word');
  });

  it('inserts short pauses around equals and inequalities', async () => {
    const spoken = await normalizeMathToSpeech('$x + 2 = 5$ and $x \\le 7$', 'clearspeak');
    expect(spoken).toMatch(/,\s*equals\s*,/i);
    expect(spoken).toMatch(/,\s*is less than or equal to\s*,/i);
  });

  it('migrates legacy gender voice preferences to Male / Female / System Default', () => {
    localStorage.setItem('csec_voice_prefs_v1', JSON.stringify({ gender: 'auto' }));
    expect(getMathSpeechPreferences().voice).toBe('system');

    localStorage.setItem('csec_voice_prefs_v1', JSON.stringify({ gender: 'female' }));
    expect(getMathSpeechPreferences().voice).toBe('female');

    localStorage.setItem('csec_voice_prefs_v1', JSON.stringify({ gender: 'male' }));
    expect(getMathSpeechPreferences().voice).toBe('male');
  });

  it('defaults narration speed to 1x and validates/persists 0.5x through 2x speeds', async () => {
    const {
      SPEECH_SPEED_OPTIONS,
      normalizeSpeechSpeed,
      saveMathSpeechPreferences,
    } = await import('./mathSpeechService');

    expect([...SPEECH_SPEED_OPTIONS]).toEqual([0.5, 0.75, 1, 1.25, 1.5, 2]);
    expect(getMathSpeechPreferences().speed).toBe(1);

    expect(normalizeSpeechSpeed(1.5)).toBe(1.5);
    expect(normalizeSpeechSpeed(3.5)).toBe(1);

    saveMathSpeechPreferences({ voice: 'female', speed: 1.25 });
    expect(getMathSpeechPreferences()).toEqual({ voice: 'female', speed: 1.25 });

    localStorage.setItem('csec_voice_prefs_v1', JSON.stringify({ voice: 'male', speed: 99 }));
    expect(getMathSpeechPreferences()).toEqual({ voice: 'male', speed: 1 });
  });
});
