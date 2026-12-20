/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Extracts all narration scripts from `src/data/scaffoldedLessons.ts` and the
 * Settings voice preview, runs Stage 1 Math-to-Speech normalization using SRE
 * (`public/sre-mathmaps`), and writes `scripts/audio-scripts.json`.
 *
 * Usage: npx tsx scripts/extract-scripts.ts
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { scaffoldedLessons } from '../src/data/scaffoldedLessons';
import {
  normalizeMathToSpeech,
  prepareTextForTts,
  registerSreCustomLoader,
} from '../src/services/mathNormalizer';

export const SETTINGS_PREVIEW_CLIP_ID = 'settings-voice-preview';
export const SETTINGS_PREVIEW_TEXT =
  'Welcome to CSEC Transformations Study Guide. For example, solve $\\frac{(x + 4)^2}{2} = 8$ and translate $A\'$ by the vector $\\begin{pmatrix} 3 \\\\ -2 \\end{pmatrix}$.';

interface ExtractedClip {
  id: string;
  lessonId: string;
  kind: 'preview' | 'notes' | 'definition' | 'tips' | 'quiz' | 'step';
  path: string; // relative to public/audio/<voice>/
  rawText: string;
  spokenText: string;
  textHash: string;
}

function hashText(text: string): string {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 16);
}

async function main() {
  registerSreCustomLoader(async (locale: string) => {
    const filePath = path.resolve(process.cwd(), 'public/sre-mathmaps', `${locale}.json`);
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as Record<string, unknown>;
  });

  const clips: ExtractedClip[] = [];

  const addClip = async (
    id: string,
    lessonId: string,
    kind: ExtractedClip['kind'],
    rawText: string
  ) => {
    const spokenText = prepareTextForTts(await normalizeMathToSpeech(rawText, 'clearspeak'));
    clips.push({
      id,
      lessonId,
      kind,
      path: `${lessonId}/${id}.mp3`,
      rawText,
      spokenText,
      textHash: hashText(spokenText),
    });
  };

  // Settings preview clip
  await addClip(SETTINGS_PREVIEW_CLIP_ID, 'settings', 'preview', SETTINGS_PREVIEW_TEXT);

  // All 9 core scaffolded lessons
  const lessons = Object.values(scaffoldedLessons);
  for (const lesson of lessons) {
    const notesRaw = `${lesson.title}. ${lesson.introNote}. ${lesson.definitions
      .map(d => `${d.term}: ${d.definition}`)
      .join('. ')}`;
    await addClip(`${lesson.lessonId}-notes`, lesson.lessonId, 'notes', notesRaw);

    for (let idx = 0; idx < lesson.definitions.length; idx++) {
      const def = lesson.definitions[idx];
      const defRaw = `${def.term}. ${def.definition}${def.example ? `. For example, ${def.example}` : ''}`;
      await addClip(`${lesson.lessonId}-def-${idx}`, lesson.lessonId, 'definition', defRaw);
    }

    const tipsRaw = `CSEC Exam Tips. ${lesson.examTips.join('. ')}`;
    await addClip(`${lesson.lessonId}-tips`, lesson.lessonId, 'tips', tipsRaw);

    if (lesson.quiz.length > 0) {
      const quizRaw = lesson.quiz
        .map((q, i) => `Question ${i + 1}. ${q.question}${q.math ? ` ${q.math}` : ''}`)
        .join('. ');
      await addClip(`${lesson.lessonId}-quiz`, lesson.lessonId, 'quiz', quizRaw);
    }

    for (const ex of lesson.examples) {
      for (let i = 0; i < ex.steps.length; i++) {
        const s = ex.steps[i];
        const stepRaw =
          s.voiceScript ??
          `Step ${i + 1}. ${s.title}. ${s.explanation}${s.math ? `. ${s.math}` : ''}`;
        await addClip(`${ex.id}-step-${i}`, lesson.lessonId, 'step', stepRaw);
      }
    }
  }

  const outPath = path.resolve(process.cwd(), 'scripts/audio-scripts.json');
  const totalWords = clips.reduce(
    (sum, c) => sum + c.spokenText.split(/\s+/).filter(Boolean).length,
    0
  );

  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        version: '1.0.0',
        extractedAt: new Date().toISOString(),
        clipCount: clips.length,
        totalWords,
        estMinutesPerVoice: +(totalWords / 145).toFixed(1),
        clips,
      },
      null,
      2
    )
  );

  console.log(
    `Extracted ${clips.length} normalized clips (${totalWords} words, ~${(totalWords / 145).toFixed(
      1
    )} min/voice) -> scripts/audio-scripts.json`
  );
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
