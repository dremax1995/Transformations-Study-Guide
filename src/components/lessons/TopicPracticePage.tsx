/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Volume2,
  Square,
  XCircle,
} from 'lucide-react';
import {
  Point,
  Polygon,
  enlargePolygon,
  reflectPoint,
  rotatePoint,
  round,
  translatePolygon,
} from '../../engine/mathEngine';
import { InteractiveCoordinateGrid } from '../math/InteractiveCoordinateGrid';
import { RichMathText } from '../math/RichMathText';
import { useSpeechNarration } from '../../utils/speech';
import { useCelebration } from '../common/CelebrationContext';

export type PracticeTopic = 'translations' | 'reflections' | 'rotations' | 'enlargements';

interface PracticeQuestion {
  tag: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  formatVectorOptions?: boolean;
  grid?: {
    objectPolygon: Polygon;
    imagePolygon?: Polygon;
    objectLabel?: string;
    imageLabel?: string;
    vector?: [number, number];
    mirrorLine?: {
      type: 'axis' | 'vertical' | 'horizontal' | 'diagonal';
      value?: number;
      name?: string;
    };
    centrePoint?: Point;
    centreLabel?: string;
    showConstructionRays?: boolean;
  };
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleWithCorrect(correct: string, distractors: string[]): { options: string[]; correctIndex: number } {
  const unique = Array.from(new Set([correct, ...distractors])).slice(0, 4);
  while (unique.length < 4) unique.push(`Option ${unique.length + 1}`);
  for (let i = unique.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [unique[i], unique[j]] = [unique[j], unique[i]];
  }
  return { options: unique, correctIndex: unique.indexOf(correct) };
}

function generateQuestion(topic: PracticeTopic): PracticeQuestion {
  if (topic === 'translations') {
    const mode = pick(['find-image', 'find-vector', 'find-object', 'describe']);
    const vx = pick([-4, -3, -2, 2, 3, 4]);
    const vy = pick([-3, -2, -1, 1, 2, 3]);
    const ax = randInt(-2, 2);
    const ay = randInt(-2, 2);
    const tri: Polygon = [
      { x: ax, y: ay },
      { x: ax + 2, y: ay },
      { x: ax, y: ay + 2 },
    ];
    const imgTri = translatePolygon(tri, [vx, vy]);
    const vStr = `$\\begin{pmatrix} ${vx} \\\\ ${vy} \\end{pmatrix}$`;

    if (mode === 'find-image') {
      const target = { x: ax + vx, y: ay + vy };
      const correct = `(${target.x}, ${target.y})`;
      const { options, correctIndex } = shuffleWithCorrect(correct, [
        `(${ax - vx}, ${ay - vy})`,
        `(${ax + vy}, ${ay + vx})`,
        `(${target.x}, ${ay - vy})`,
      ]);
      return {
        tag: 'Find the Image',
        prompt: `Point $A(${ax}, ${ay})$ is translated by the column vector ${vStr}. What are the coordinates of $A'$?`,
        options,
        correctIndex,
        explanation: `Add the vector to the object: $x' = ${ax} + (${vx}) = ${target.x}$ and $y' = ${ay} + (${vy}) = ${target.y}$, giving $A'(${target.x}, ${target.y})$.`,
        grid: { objectPolygon: tri, imagePolygon: imgTri, objectLabel: 'T', imageLabel: "T'", vector: [vx, vy], showConstructionRays: true },
      };
    }

    if (mode === 'find-vector') {
      const { options, correctIndex } = shuffleWithCorrect(vStr, [
        `$\\begin{pmatrix} ${-vx} \\\\ ${-vy} \\end{pmatrix}$`,
        `$\\begin{pmatrix} ${vy} \\\\ ${vx} \\end{pmatrix}$`,
        `$\\begin{pmatrix} ${vx} \\\\ ${-vy} \\end{pmatrix}$`,
      ]);
      return {
        tag: 'Find the Vector',
        prompt: `Object $T$ maps onto image $T'$, with $A(${ax}, ${ay})$ mapping to $A'(${ax + vx}, ${ay + vy})$. Which column vector describes this translation?`,
        options,
        correctIndex,
        explanation: `Use Image minus Object: horizontal $= ${ax + vx} - (${ax}) = ${vx}$ and vertical $= ${ay + vy} - (${ay}) = ${vy}$, giving ${vStr}.`,
        grid: { objectPolygon: tri, imagePolygon: imgTri, objectLabel: 'T', imageLabel: "T'", vector: [vx, vy], showConstructionRays: true },
      };
    }

    if (mode === 'find-object') {
      const ix = ax + vx;
      const iy = ay + vy;
      const correct = `(${ax}, ${ay})`;
      const { options, correctIndex } = shuffleWithCorrect(correct, [
        `(${ix + vx}, ${iy + vy})`,
        `(${ix - vy}, ${iy - vx})`,
        `(${ax}, ${iy + vy})`,
      ]);
      return {
        tag: 'Work Backwards',
        prompt: `The image $A'(${ix}, ${iy})$ was formed by translating object $A$ by ${vStr}. What were the coordinates of $A$?`,
        options,
        correctIndex,
        explanation: `Subtract the vector from the image: $x = ${ix} - (${vx}) = ${ax}$ and $y = ${iy} - (${vy}) = ${ay}$, so $A(${ax}, ${ay})$.`,
        grid: { objectPolygon: tri, imagePolygon: imgTri, objectLabel: 'T', imageLabel: "T'", vector: [vx, vy], showConstructionRays: true },
      };
    }

    const correct = `Translation mapping $T$ onto $T'$ by the column vector ${vStr}`;
    const { options, correctIndex } = shuffleWithCorrect(correct, [
      `Translation by ${vx} units right and ${vy} units up`,
      `Reflection in the line $x = ${vx}$`,
      `Translation mapping $T$ onto $T'$ by the column vector $\\begin{pmatrix} ${-vx} \\\\ ${-vy} \\end{pmatrix}$`,
    ]);
    return {
      tag: 'Describe Fully',
      prompt: `Select the complete CSEC description for the translation mapping object $T$ onto image $T'$.`,
      options,
      correctIndex,
      explanation: `Full CSEC marks require naming "Translation", stating the object and image ($T$ onto $T'$), and giving the stacked column vector ${vStr}.`,
      grid: { objectPolygon: tri, imagePolygon: imgTri, objectLabel: 'T', imageLabel: "T'", vector: [vx, vy], showConstructionRays: true },
    };
  }

  if (topic === 'reflections') {
    const lineOpts = [
      { key: 'x-axis' as const, label: 'the x-axis (y = 0)', mirror: { type: 'axis' as const, name: 'x-axis' } },
      { key: 'y-axis' as const, label: 'the y-axis (x = 0)', mirror: { type: 'axis' as const, name: 'y-axis' } },
      { key: 'y=x' as const, label: 'the line $y = x$', mirror: { type: 'diagonal' as const, name: 'y = x' } },
      { key: 'y=-x' as const, label: 'the line $y = -x$', mirror: { type: 'diagonal' as const, name: 'y = -x' } },
      { key: { type: 'vertical' as const, x: 1 }, label: 'the line $x = 1$', mirror: { type: 'vertical' as const, value: 1, name: 'x = 1' } },
      { key: { type: 'horizontal' as const, y: 1 }, label: 'the line $y = 1$', mirror: { type: 'horizontal' as const, value: 1, name: 'y = 1' } },
    ];
    const chosen = pick(lineOpts);
    const p: Point = { x: pick([-3, -2, 2, 3, 4]), y: pick([-2, 2, 3, 4]) };
    const imgP = reflectPoint(p, chosen.key);
    const tri: Polygon = [
      p,
      { x: Math.max(-5, Math.min(5, p.x + 1)), y: p.y },
      { x: p.x, y: Math.max(-5, Math.min(5, p.y - 2)) },
    ];
    const imgTri = tri.map(pt => reflectPoint(pt, chosen.key));
    const askLine = pick([true, false]);

    if (askLine) {
      const correct = `Reflection in ${chosen.label}`;
      const distractors = lineOpts
        .filter(o => o.label !== chosen.label)
        .slice(0, 3)
        .map(o => `Reflection in ${o.label}`);
      const { options, correctIndex } = shuffleWithCorrect(correct, distractors);
      return {
        tag: 'Find the Mirror Line',
        prompt: `Describe fully the single reflection that maps $P(${p.x}, ${p.y})$ onto $P'(${imgP.x}, ${imgP.y})$ (and shape $T$ onto $T'$).`,
        options,
        correctIndex,
        explanation: `The mirror line sits halfway between each matching pair at a right angle. Checking the midpoint confirms it is ${chosen.label}.`,
        grid: { objectPolygon: tri, imagePolygon: imgTri, objectLabel: 'T', imageLabel: "T'", mirrorLine: chosen.mirror, showConstructionRays: true },
      };
    }

    const correct = `(${imgP.x}, ${imgP.y})`;
    const { options, correctIndex } = shuffleWithCorrect(correct, [
      `(${-p.x}, ${-p.y})`,
      `(${p.y}, ${p.x})`,
      `(${p.x}, ${-p.y})`,
      `(${-p.x}, ${p.y})`,
    ].filter(s => s !== correct));
    return {
      tag: 'Find the Reflected Image',
      prompt: `Point $P(${p.x}, ${p.y})$ is reflected in ${chosen.label}. What are the coordinates of $P'$?`,
      options,
      correctIndex,
      explanation: `Reflecting $P(${p.x}, ${p.y})$ across ${chosen.label} keeps equal perpendicular distance on the opposite side, landing at $P'(${imgP.x}, ${imgP.y})$.`,
      grid: { objectPolygon: tri, imagePolygon: imgTri, objectLabel: 'T', imageLabel: "T'", mirrorLine: chosen.mirror, showConstructionRays: true },
    };
  }

  if (topic === 'rotations') {
    const cases = [
      { angle: 90, label: '90° anticlockwise (270° clockwise)', rule: '$(x, y) \\to (-y, x)$' },
      { angle: -90, label: '90° clockwise (270° anticlockwise)', rule: '$(x, y) \\to (y, -x)$' },
      { angle: 180, label: '180° (clockwise or anticlockwise)', rule: '$(x, y) \\to (-x, -y)$' },
    ];
    const chosen = pick(cases);
    const p: Point = { x: pick([1, 2, 3, 4]), y: pick([1, 2, 3]) };
    const imgP = rotatePoint(p, chosen.angle, { x: 0, y: 0 });
    const tri: Polygon = [p, { x: p.x + 2, y: p.y }, { x: p.x, y: p.y + 1 }];
    const imgTri = tri.map(pt => rotatePoint(pt, chosen.angle, { x: 0, y: 0 }));
    const askDesc = pick([true, false]);

    if (askDesc) {
      const correct = `Rotation of ${chosen.label} about centre (0, 0)`;
      const { options, correctIndex } = shuffleWithCorrect(correct, [
        ...cases.filter(c => c.angle !== chosen.angle).map(c => `Rotation of ${c.label} about centre (0, 0)`),
        'Reflection in the line $y = -x$',
      ]);
      return {
        tag: 'Identify & Describe Rotation',
        prompt: `Describe fully the rotation mapping triangle $T$ onto $T'$, where $A(${p.x}, ${p.y})$ maps to $A'(${imgP.x}, ${imgP.y})$.`,
        options,
        correctIndex,
        explanation: `Using ${chosen.rule}, $(${p.x}, ${p.y})$ maps to $(${imgP.x}, ${imgP.y})$. Always state rotation, angle & direction, and centre (0, 0).`,
        grid: { objectPolygon: tri, imagePolygon: imgTri, objectLabel: 'T', imageLabel: "T'", centrePoint: { x: 0, y: 0 }, centreLabel: 'Centre (0, 0)', showConstructionRays: false },
      };
    }

    const correct = `(${imgP.x}, ${imgP.y})`;
    const { options, correctIndex } = shuffleWithCorrect(correct, [
      `(${p.y}, ${-p.x})`,
      `(${-p.y}, ${p.x})`,
      `(${-p.x}, ${-p.y})`,
      `(${p.x}, ${-p.y})`,
    ].filter(s => s !== correct));
    return {
      tag: 'Rotate About Origin',
      prompt: `Point $A(${p.x}, ${p.y})$ is rotated ${chosen.label} about the origin $(0, 0)$. What is $A'$?`,
      options,
      correctIndex,
      explanation: `Apply the origin rotation rule ${chosen.rule}: $A(${p.x}, ${p.y}) \\to A'(${imgP.x}, ${imgP.y})$.`,
      grid: { objectPolygon: tri, imagePolygon: imgTri, objectLabel: 'T', imageLabel: "T'", centrePoint: { x: 0, y: 0 }, centreLabel: 'Centre (0, 0)', showConstructionRays: false },
    };
  }

  // Enlargements
  const kList = [2, 3, 0.5, -1, -2];
  const k = pick(kList);
  const mode = pick(['find-image', 'area-scale', 'describe']);
  const tri: Polygon =
    k === 3 || k === -2
      ? [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 }]
      : k === 0.5
      ? [{ x: 2, y: 2 }, { x: 6, y: 2 }, { x: 2, y: 4 }]
      : [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 2 }];
  const imgTri = enlargePolygon(tri, k, { x: 0, y: 0 });
  const kDisplay = k === 0.5 ? '$\\frac{1}{2}$' : `$${k}$`;

  if (mode === 'area-scale') {
    const baseArea = pick([4, 6, 8, 12]);
    const ansArea = round(baseArea * k * k, 2);
    const correct = `${ansArea} cm²`;
    const { options, correctIndex } = shuffleWithCorrect(correct, [
      `${round(baseArea * Math.abs(k), 2)} cm²`,
      `${round(baseArea * Math.abs(k) * 2, 2)} cm²`,
      `${round(baseArea / (k * k), 2)} cm²`,
    ]);
    return {
      tag: 'Area Scale Factor',
      prompt: `A shape has area $${baseArea}\\text{ cm}^2$. It is enlarged by scale factor $k =$ ${kDisplay}. What is the area of the image?`,
      options,
      correctIndex,
      explanation: `Area scales by $k^2 = (${k === 0.5 ? '\\frac{1}{2}' : k})^2 = ${round(k * k, 2)}$. So image area $= ${baseArea} \\times ${round(k * k, 2)} = ${ansArea}\\text{ cm}^2$.`,
      grid: { objectPolygon: tri, imagePolygon: imgTri, objectLabel: 'T', imageLabel: "T'", centrePoint: { x: 0, y: 0 }, centreLabel: 'Centre (0, 0)', showConstructionRays: true },
    };
  }

  if (mode === 'describe') {
    const correct = `Enlargement mapping $T$ onto $T'$, centre $(0, 0)$, scale factor ${kDisplay}`;
    const { options, correctIndex } = shuffleWithCorrect(correct, [
      `Enlargement mapping $T$ onto $T'$, centre $(0, 0)$, scale factor $${-k}$`,
      `Translation mapping $T$ onto $T'$`,
      `Enlargement of scale factor ${kDisplay} (no centre stated)`,
    ]);
    return {
      tag: 'Describe Fully',
      prompt: `Which statement fully describes the enlargement mapping object $T$ onto image $T'$?`,
      options,
      correctIndex,
      explanation: `A full enlargement description must state "Enlargement", both shapes ($T$ onto $T'$), the centre $(0, 0)$, and the signed scale factor ${kDisplay}.`,
      grid: { objectPolygon: tri, imagePolygon: imgTri, objectLabel: 'T', imageLabel: "T'", centrePoint: { x: 0, y: 0 }, centreLabel: 'Centre (0, 0)', showConstructionRays: true },
    };
  }

  const p = tri[1];
  const q = imgTri[1];
  const correct = `(${q.x}, ${q.y})`;
  const { options, correctIndex } = shuffleWithCorrect(correct, [
    `(${-q.x}, ${-q.y})`,
    `(${round(p.x + k, 1)}, ${round(p.y + k, 1)})`,
    `(${round(p.x * Math.abs(k), 1)}, ${round(p.y * Math.abs(k), 1)})`,
  ].filter(s => s !== correct));
  return {
    tag: 'Find the Enlarged Image',
    prompt: `Object point $B(${p.x}, ${p.y})$ is enlarged from centre $(0, 0)$ with scale factor $k =$ ${kDisplay}. What is $B'$?`,
    options,
    correctIndex,
    explanation: `Multiply both coordinates by $k$: $B' = (${k === 0.5 ? '\\frac{1}{2}' : k} \\times ${p.x},\\; ${k === 0.5 ? '\\frac{1}{2}' : k} \\times ${p.y}) = (${q.x}, ${q.y})$.`,
    grid: { objectPolygon: tri, imagePolygon: imgTri, objectLabel: 'T', imageLabel: "T'", centrePoint: { x: 0, y: 0 }, centreLabel: 'Centre (0, 0)', showConstructionRays: true },
  };
}

const TOPIC_META: Record<PracticeTopic, { title: string; subtitle: string; prevPath: string; nextPath: string }> = {
  translations: {
    title: 'Translation Practice',
    subtitle: 'Unlimited randomised CSEC questions mixing vectors, forward/reverse mapping, and full descriptions.',
    prevPath: '/translations/core',
    nextPath: '/reflections/core',
  },
  reflections: {
    title: 'Reflection Practice',
    subtitle: 'Keep practising mirror lines, coordinate flips, parallel lines, and full descriptions until confident.',
    prevPath: '/reflections/lines',
    nextPath: '/rotations/core',
  },
  rotations: {
    title: 'Rotation Practice',
    subtitle: 'Practise 90°, 180°, and 270° turns, identifying angles/directions, and describing rotations fully.',
    prevPath: '/rotations/centres',
    nextPath: '/enl/core',
  },
  enlargements: {
    title: 'Enlargement Practice',
    subtitle: 'Practise positive, fractional, and negative scale factors, area scaling, and full CSEC descriptions.',
    prevPath: '/enl/negative',
    nextPath: '/combinations',
  },
};

interface TopicPracticePageProps {
  topic: PracticeTopic;
  onNavigate: (path: string) => void;
}

export const TopicPracticePage: React.FC<TopicPracticePageProps> = ({ topic, onNavigate }) => {
  const meta = TOPIC_META[topic];
  const { celebrate } = useCelebration();
  const { activeClipId, isSupported, toggleSpeech } = useSpeechNarration(`practice-${topic}`);
  const [question, setQuestion] = useState<PracticeQuestion>(() => generateQuestion(topic));
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [stats, setStats] = useState({ total: 0, correct: 0, streak: 0 });

  useEffect(() => {
    setQuestion(generateQuestion(topic));
    setSelected(null);
    setSubmitted(false);
    setStats({ total: 0, correct: 0, streak: 0 });
  }, [topic]);

  const nextRandom = useCallback(() => {
    setQuestion(generateQuestion(topic));
    setSelected(null);
    setSubmitted(false);
  }, [topic]);

  const handleSubmit = () => {
    if (selected === null || submitted) return;
    const isRight = selected === question.correctIndex;
    setSubmitted(true);
    if (isRight) celebrate();
    setStats(prev => ({
      total: prev.total + 1,
      correct: prev.correct + (isRight ? 1 : 0),
      streak: isRight ? prev.streak + 1 : 0,
    }));
  };

  const accuracy = stats.total ? Math.round((stats.correct / stats.total) * 100) : 0;

  return (
    <div className="space-y-6 pb-20 max-w-6xl mx-auto">
      <header className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--primary)]/10 text-[var(--primary)]">
            Unlimited Mixed Practice
          </span>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] bg-clip-text text-transparent">
            {meta.title}
          </h1>
          <p className="text-sm text-[var(--muted)] font-medium">{meta.subtitle}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-center">
            <span className="block text-[10px] font-bold uppercase text-[var(--muted)]">Correct</span>
            <span className="text-lg font-black text-[var(--text)]">{stats.correct}/{stats.total}</span>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-center">
            <span className="block text-[10px] font-bold uppercase text-[var(--muted)]">Accuracy</span>
            <span className="text-lg font-black text-[var(--primary)]">{accuracy}%</span>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-center">
            <span className="block text-[10px] font-bold uppercase text-[var(--muted)]">Streak</span>
            <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{stats.streak}</span>
          </div>
        </div>
      </header>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-black">
              {question.tag}
            </span>
            <button
              type="button"
              disabled={!isSupported}
              onClick={() =>
                toggleSpeech(
                  'pq',
                  `${question.prompt}. ${submitted ? question.explanation : ''}`
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:border-[var(--primary)] disabled:opacity-45"
            >
              {activeClipId === 'pq' ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>Listen</span>
                </>
              )}
            </button>
          </div>

          <p className="text-sm sm:text-base font-bold text-[var(--text)] leading-relaxed">
            <RichMathText text={question.prompt} />
          </p>

          <div className="space-y-2.5">
            {question.options.map((opt, i) => {
              const chosen = selected === i;
              const isCorrectOpt = submitted && i === question.correctIndex;
              const isWrongChoice = submitted && chosen && i !== question.correctIndex;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelected(i)}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all flex items-center justify-between gap-2 ${
                    isCorrectOpt
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : isWrongChoice
                      ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      : chosen
                      ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]'
                      : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--text)]'
                  }`}
                >
                  <span><RichMathText text={opt} formatBarePairs={question.formatVectorOptions} /></span>
                  {isCorrectOpt && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  {isWrongChoice && <XCircle className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          {submitted && (
            <div className={`p-4 rounded-2xl text-xs sm:text-sm font-medium leading-relaxed ${
              selected === question.correctIndex
                ? 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-500/12 text-rose-800 dark:text-rose-200'
            }`}>
              <strong className="font-black block mb-1">
                {selected === question.correctIndex ? 'Well done!' : 'Worked Explanation:'}
              </strong>
              <RichMathText text={question.explanation} />
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            {!submitted ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={selected === null}
                className="flex-1 py-3 rounded-xl font-bold text-xs sm:text-sm bg-[var(--primary)] text-white shadow-sm hover:opacity-95 disabled:opacity-40"
              >
                Check Answer
              </button>
            ) : (
              <button
                type="button"
                onClick={nextRandom}
                className="flex-1 py-3 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white shadow-sm flex items-center justify-center gap-2 hover:opacity-95"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Next Random Question</span>
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-[var(--text)]">Visual Reference Grid</h2>
            <span className="text-xs font-bold text-[var(--muted)]">
              {submitted ? 'Solution shown' : 'Shown after checking'}
            </span>
          </div>
          {question.grid && (() => {
            const isWorkBackwards = question.tag === 'Work Backwards';
            const showImageBeforeSubmit =
              isWorkBackwards ||
              question.tag.includes('Describe') ||
              question.tag.includes('Mirror') ||
              question.tag.includes('Vector') ||
              question.tag.includes('Identify');
            const objectPoly =
              !submitted && isWorkBackwards ? [] : question.grid.objectPolygon;
            const imagePoly =
              submitted || showImageBeforeSubmit ? question.grid.imagePolygon : undefined;
            return (
              <InteractiveCoordinateGrid
                objectPolygon={objectPoly}
                imagePolygon={imagePoly}
                objectLabel={question.grid.objectLabel}
                imageLabel={question.grid.imageLabel}
                vector={submitted ? question.grid.vector : undefined}
                mirrorLine={submitted ? question.grid.mirrorLine : undefined}
                centrePoint={submitted ? question.grid.centrePoint : undefined}
                centreLabel={question.grid.centreLabel}
                showConstructionRays={submitted ? question.grid.showConstructionRays : false}
                width={420}
                height={420}
              />
            );
          })()}
        </div>
      </div>

      <footer className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate(meta.prevPath)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--surface-hover)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text)]"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Lesson</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate(meta.nextPath)}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white shadow-sm hover:opacity-95"
        >
          <span>Next Topic</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
};
