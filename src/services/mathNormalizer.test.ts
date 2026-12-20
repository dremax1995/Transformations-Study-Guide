import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  applyPronunciationDictionary,
  normalizeMathToSpeech,
  normalizeMathToSpeechSync,
  prepareTextForTts,
  registerSreCustomLoader,
} from './mathNormalizer';

describe('mathNormalizer — Required Section 8 Math-to-Speech Rules', () => {
  beforeAll(() => {
    registerSreCustomLoader(async (locale: string) => {
      const filePath = path.resolve(process.cwd(), 'public/sre-mathmaps', `${locale}.json`);
      return JSON.parse(fs.readFileSync(filePath, 'utf8')) as Record<string, unknown>;
    });
  });

  it('reads fractions and negative fractions without ever saying "slash"', async () => {
    const pos = await normalizeMathToSpeech('Scale factor 3/2.');
    expect(pos.toLowerCase()).toContain('3 over 2');
    expect(pos.toLowerCase()).not.toContain('slash');

    const neg = await normalizeMathToSpeech('Scale factor -3/2.');
    expect(neg.toLowerCase()).toContain('negative 3 over 2');
    expect(neg.toLowerCase()).not.toContain('slash');

    // Prose slashes must remain untouched
    const prose = await normalizeMathToSpeech('May/June 2027 syllabus.');
    expect(prose).toContain('May/June');
    expect(prose.toLowerCase()).not.toContain('over');
  });

  it('reads division, powers, superscripts, and roots clearly', async () => {
    expect((await normalizeMathToSpeech('3 ÷ 2')).toLowerCase()).toContain('3 divided by 2');
    expect((await normalizeMathToSpeech('x²')).toLowerCase()).toContain('x squared');
    expect((await normalizeMathToSpeech('x³')).toLowerCase()).toContain('x cubed');
    expect((await normalizeMathToSpeech('2ⁿ')).toLowerCase()).toContain('2 raised to the power of n');

    const root = await normalizeMathToSpeech('√(x+1)');
    expect(root.toLowerCase()).toContain('square root of the quantity x plus 1');
  });

  it('reads primes cleanly while protecting English contractions', async () => {
    expect(await normalizeMathToSpeech("Point A'")).toContain('A prime');
    expect(await normalizeMathToSpeech("Point A''")).toContain('A double prime');

    const prose = await normalizeMathToSpeech("Don't forget it's the shape's orientation.");
    expect(prose.toLowerCase()).not.toContain('prime');
  });

  it('reads coordinates, angles, segments, and inequalities cleanly', async () => {
    const pt = await normalizeMathToSpeech('Plot (3,-2).');
    expect(pt.toLowerCase()).toContain('the point with coordinates 3, negative 2');

    const angle = await normalizeMathToSpeech('Rotate by 180°.');
    expect(angle.toLowerCase()).toContain('one hundred and eighty degrees');

    const latexAngle = await normalizeMathToSpeech('Rotate $180^\\circ$.');
    expect(latexAngle.toLowerCase()).toContain('one hundred and eighty degrees');
    expect(latexAngle.toLowerCase()).not.toContain('composed with');

    const seg = await normalizeMathToSpeech('Show that AB = CD.');
    expect(seg).toContain('A B');
    expect(seg).toContain('C D');
    expect(seg.toLowerCase()).toContain('equals');

    const neq = await normalizeMathToSpeech('x ≠ 0');
    expect(neq.toLowerCase()).toContain('is not equal to');
    expect(neq).toContain('0');
  });

  it('keeps CSEC as "see sec" and column vectors free of duplication or "matrix"', async () => {
    const csec = await normalizeMathToSpeech('CSEC exam prep.');
    expect(csec.toLowerCase()).toContain('see sec');
    expect(csec.toLowerCase()).not.toMatch(/\bcsec\b/);
    expect(applyPronunciationDictionary('ACSEC')).toBe('ACSEC');

    const vec = normalizeMathToSpeechSync(
      "Translate A' by column vector \\begin{pmatrix} 3 \\\\ -2 \\end{pmatrix}."
    );
    expect(vec.toLowerCase()).toContain('by the vector 3, negative 2');
    expect(vec.toLowerCase()).not.toContain('column vector, column vector');
    expect(vec.toLowerCase()).not.toContain('matrix');
  });

  it('leaves zero raw LaTeX escapes or robotic paren words in normalized text', async () => {
    const tricky = await normalizeMathToSpeech(
      'Find $A\' = (1 + 2,\\; 1 + 2)$ and rotate $90^\\circ$ about $(0, 0)$.'
    );
    expect(tricky).not.toContain('\\');
    expect(tricky.toLowerCase()).not.toContain('composed with');
    expect(tricky.toLowerCase()).not.toContain('open paren');
    expect(tricky.toLowerCase()).not.toContain('close paren');
  });

  it('cleans SRE arrow and empty prime artifacts in normalized speech', async () => {
    const cleaned = applyPronunciationDictionary('right double arrow empty A prime');
    expect(cleaned).toBe('gives A prime');

    const arrow = await normalizeMathToSpeech('$A \\rightarrow A\'$');
    expect(arrow.toLowerCase()).not.toContain('right arrow');
    expect(arrow.toLowerCase()).not.toContain('empty');
    expect(arrow).toContain('A prime');
  });

  it('hyphenates uppercase A prime labels for TTS while leaving lowercase prose untouched', () => {
    expect(prepareTextForTts('Translate A prime and A double prime.')).toBe(
      'Translate A-prime and A-double-prime.'
    );
    expect(prepareTextForTts('Marked with a prime symbol.')).toBe(
      'Marked with a prime symbol.'
    );
    expect(prepareTextForTts('Join A A prime and A maps to A prime.')).toBe(
      'Join A, A-prime and A, maps to A-prime.'
    );
  });
});
