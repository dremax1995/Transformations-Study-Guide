/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Eye, CheckCircle2, XCircle, ArrowRight, RefreshCw, Zap, 
  Award, ShieldAlert, Sparkles, HelpCircle 
} from 'lucide-react';
import { InteractiveCoordinateGrid } from '../math/InteractiveCoordinateGrid';
import { MathText } from '../math/MathText';
import { useProgress } from '../../context/ProgressContext';
import { useCelebration } from '../common/CelebrationContext';
import { Point } from '../../engine/mathEngine';

interface ChallengeItem {
  id: string;
  scenario: string;
  objectPolygon?: Point[];
  imagePolygon?: Point[];
  objectLabel?: string;
  imageLabel?: string;
  objectVertexLabels?: string[];
  imageVertexLabels?: string[];
  question: string;
  options: { text: string; math?: string; isCorrect: boolean }[];
  explanation: string;
  explanationMath?: string;
  scenarioMath?: string;
  goldenRule: string;
}

const CHALLENGES: ChallengeItem[] = [
  {
    id: 'ovi-1',
    scenario: 'Triangle P with vertex A(1, 2) maps to Triangle Q with matching point D(6, -2).',
    objectPolygon: [{ x: 1, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 4 }],
    imagePolygon: [{ x: 6, y: -2 }, { x: 8, y: -2 }, { x: 7, y: 0 }],
    objectLabel: 'P (Object)',
    imageLabel: "Q (Image)",
    objectVertexLabels: ['A', 'B', 'C'],
    imageVertexLabels: ['D', 'E', 'F'],
    question: 'What is the translation vector from shape P to shape Q?',
    options: [
      { text: 'Vector', math: '\\begin{pmatrix} 5 \\\\ -4 \\end{pmatrix}', isCorrect: true },
      { text: 'Vector', math: '\\begin{pmatrix} -5 \\\\ 4 \\end{pmatrix}', isCorrect: false },
      { text: 'Vector', math: '\\begin{pmatrix} 9 \\\\ 2 \\end{pmatrix}', isCorrect: false },
      { text: 'Vector', math: '\\begin{pmatrix} -4 \\\\ 5 \\end{pmatrix}', isCorrect: false },
    ],
    explanation: 'Subtract the object coordinates from the image coordinates. The forward translation vector is:',
    explanationMath: '\\begin{pmatrix} 5 \\\\ -4 \\end{pmatrix}',
    goldenRule: '\\text{Vector} = \\text{Image} - \\text{Object}',
  },
  {
    id: 'ovi-2',
    scenario: 'Two triangles are on a grid: ABC has a base of 6 cm, and DEF has a base of 3 cm. DEF is the image of ABC.',
    objectPolygon: [{ x: -3, y: -1 }, { x: 3, y: -1 }, { x: 0, y: 3 }],
    imagePolygon: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 2.5, y: 3 }],
    objectLabel: 'ABC (Base 6)',
    imageLabel: "DEF (Base 3)",
    objectVertexLabels: ['A', 'B', 'C'],
    imageVertexLabels: ['D', 'E', 'F'],
    question: 'What is the scale factor k from ABC to DEF?',
    options: [
      { text: 'Scale factor', math: 'k = \\frac{1}{2} \\text{ (or } 0.5)', isCorrect: true },
      { text: 'Scale factor', math: 'k = 2', isCorrect: false },
      { text: 'Scale factor', math: 'k = -2', isCorrect: false },
      { text: 'Scale factor', math: 'k = -\\frac{1}{2}', isCorrect: false },
    ],
    explanation: 'Scale factor k = Image length / Object length = 3 / 6 = 1/2. Because it shrinks, 0 < k < 1.',
    goldenRule: 'k = \\frac{\\text{Image Length}}{\\text{Object Length}}',
  },
  {
    id: 'ovi-3',
    scenario: 'A student wrote the translation vector shown below, but subtracted the image coordinates from the object coordinates.',
    scenarioMath: '\\begin{pmatrix} -3 \\\\ 4 \\end{pmatrix}',
    question: 'What error did the student commit, and what is the true vector from Object to Image?',
    options: [
      { text: 'They calculated Object - Image; the true vector is', math: '\\begin{pmatrix} 3 \\\\ -4 \\end{pmatrix}', isCorrect: true },
      { text: 'They calculated correctly; the true vector is', math: '\\begin{pmatrix} -3 \\\\ 4 \\end{pmatrix}', isCorrect: false },
      { text: 'They forgot the scale factor', isCorrect: false },
      { text: 'They calculated Image + Object', isCorrect: false },
    ],
    explanation: 'Subtracting Object − Image gives the reverse vector from image back to object. The true forward vector is:',
    explanationMath: '\\begin{pmatrix} 3 \\\\ -4 \\end{pmatrix}',
    goldenRule: '\\text{Forward Vector} = -\\text{Reverse Vector}',
  },
  {
    id: 'ovi-4',
    scenario: 'Triangle K turns 90° clockwise about the origin to make Triangle L.',
    objectPolygon: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 4 }],
    imagePolygon: [{ x: 1, y: -1 }, { x: 1, y: -3 }, { x: 4, y: -1 }],
    objectLabel: 'K (Object)',
    imageLabel: "L (Image)",
    objectVertexLabels: ['A', 'B', 'C'],
    imageVertexLabels: ['D', 'E', 'F'],
    question: 'What move returns image L back to shape K?',
    options: [
      { text: 'Rotation of 90° anticlockwise about the origin', isCorrect: true },
      { text: 'Rotation of 90° clockwise about the origin', isCorrect: false },
      { text: 'Reflection in the line y = -x', isCorrect: false },
      { text: 'Rotation of 180° about the origin', isCorrect: false },
    ],
    explanation: 'To undo a 90° clockwise rotation, turn 90° in the opposite direction (anticlockwise) about the same centre.',
    goldenRule: '\\text{Inverse of } 90^\\circ \\text{ CW is } 90^\\circ \\text{ ACW (or } 270^\\circ \\text{ CW)}',
  },
  {
    id: 'ovi-5',
    scenario: 'An exam question gives original shape T an area of 8 cm² and its image M an area of 32 cm².',
    question: 'Assuming a positive enlargement, what is the scale factor k from T to M?',
    options: [
      { text: 'Scale factor', math: 'k = 2', isCorrect: true },
      { text: 'Scale factor', math: 'k = 4', isCorrect: false },
      { text: 'Scale factor', math: 'k = 16', isCorrect: false },
      { text: 'Scale factor', math: 'k = 0.5', isCorrect: false },
    ],
    explanation: 'Area scale factor = k² = Image Area / Object Area = 32 / 8 = 4. Therefore linear scale factor k = √4 = 2.',
    goldenRule: '\\text{Area of Image} = k^2 \\times \\text{Area of Object}',
  },
  {
    id: 'ovi-6',
    scenario: 'The diagram shows original shape XYZ and image KLM. Point X is at (1, 2), and the matching point K is at (1, -2).',
    objectPolygon: [{ x: 1, y: 2 }, { x: 4, y: 2 }, { x: 3, y: 5 }],
    imagePolygon: [{ x: 1, y: -2 }, { x: 4, y: -2 }, { x: 3, y: -5 }],
    objectLabel: 'XYZ (Object)',
    imageLabel: "KLM (Image)",
    objectVertexLabels: ['X', 'Y', 'Z'],
    imageVertexLabels: ['K', 'L', 'M'],
    question: 'Which figure is the original Object, and across which line was it reflected to form the Image?',
    options: [
      { text: 'XYZ is the Object; reflected in the x-axis (line y = 0)', isCorrect: true },
      { text: 'KLM is the Object; reflected in the y-axis', isCorrect: false },
      { text: 'XYZ is the Object; reflected in the line y = 2', isCorrect: false },
      { text: 'KLM is the Object; reflected in the x-axis', isCorrect: false },
    ],
    explanation: 'Shape XYZ is the original. The x-coordinate stays the same while the y-coordinate changes from 2 to -2, so it is reflected in the x-axis (y = 0).',
    goldenRule: '\\text{Object = original shape, Image = result}',
  },
];

export const ObjectVsImageChallenge: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const { saveQuizScore } = useProgress();
  const { celebrate } = useCelebration();
  const current = CHALLENGES[currentIndex];

  const handleSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    const isCorrect = current.options[index].isCorrect;
    if (isCorrect) {
      celebrate();
      setScore(prev => prev + 1);
      setStreak(prev => prev + 1);
    } else {
      setStreak(0);
    }

    saveQuizScore(current.id, isCorrect ? 100 : 0);
  };

  const handleNext = () => {
    setIsAnswered(false);
    setSelectedOption(null);
    setCurrentIndex((prev) => (prev + 1) % CHALLENGES.length);
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setStreak(0);
  };

  const isCurrentCorrect = selectedOption !== null && current.options[selectedOption]?.isCorrect;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[var(--surface)] to-[var(--surface-hover)] border border-[var(--border)] p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-[var(--primary)] text-xs font-bold uppercase tracking-wider mb-1">
            <Eye className="w-4 h-4" />
            <span>Transformation Practice</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[var(--text)] tracking-tight">
            Object vs. Image Challenge
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
            Practise avoiding common mix-ups with vector direction, scale factors and image notation.
          </p>
        </div>

        {/* Score & Streak */}
        <div className="flex items-center space-x-3">
          <div className="px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-center shadow-xs">
            <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">Score</span>
            <span className="text-base font-black text-[var(--primary)]">{score} / {CHALLENGES.length}</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/20 text-center shadow-xs">
            <span className="text-[10px] uppercase font-bold text-[var(--primary)] block">Streak</span>
            <span className="text-base font-black text-[var(--primary)] flex items-center justify-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {streak}
            </span>
          </div>
        </div>
      </div>

      {/* Main Challenge Card */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-xs space-y-6">
        {/* Progress Tracker */}
        <div className="flex items-center justify-between text-xs font-bold text-[var(--muted)] border-b border-[var(--border)] pb-3">
          <span className="text-[var(--primary)]">
            Question {currentIndex + 1} of {CHALLENGES.length}
          </span>
          <div className="w-32 bg-[var(--surface-hover)] rounded-full h-2 overflow-hidden border border-[var(--border)]">
            <div 
              className="bg-[var(--primary)] h-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / CHALLENGES.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Scenario & Optional Coordinate Grid */}
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[var(--surface-hover)] border border-[var(--border)] text-xs sm:text-sm font-medium text-[var(--text)] leading-relaxed">
            {current.scenario}
            {current.scenarioMath && <MathText math={current.scenarioMath} />}
          </div>

          {current.objectPolygon && current.imagePolygon && (
            <div className="flex justify-center p-3 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
              <InteractiveCoordinateGrid
                objectPolygon={current.objectPolygon}
                imagePolygon={current.imagePolygon}
                objectLabel={current.objectLabel || 'Object'}
                imageLabel={current.imageLabel || 'Image'}
                objectVertexLabels={current.objectVertexLabels}
                imageVertexLabels={current.imageVertexLabels}
                width={380}
                height={340}
              />
            </div>
          )}

          <h3 className="text-sm sm:text-base font-bold text-[var(--text)] pt-2">
            {current.question}
          </h3>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {current.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            let style = 'bg-[var(--surface-hover)] border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)] hover:bg-[var(--surface)]';

            if (isAnswered) {
              if (opt.isCorrect) {
                style = 'bg-emerald-500/10 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold';
              } else if (isSelected && !opt.isCorrect) {
                style = 'bg-rose-500/10 border-rose-500 text-rose-800 dark:text-rose-200';
              }
            } else if (isSelected) {
              style = 'bg-[var(--primary)]/10 border-[var(--primary)] text-[var(--primary)] font-bold';
            }

            return (
              <button
                key={idx}
                disabled={isAnswered}
                onClick={() => handleSelect(idx)}
                className={`p-4 rounded-xl border text-xs sm:text-sm text-left flex items-center justify-between transition-all cursor-pointer ${style}`}
              >
                <div className="flex items-center space-x-2.5">
                  <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px] shrink-0 font-bold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt.text}</span>
                  {opt.math && <MathText math={opt.math} className="font-bold ml-1" />}
                </div>
                {isAnswered && opt.isCorrect && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                )}
                {isAnswered && isSelected && !opt.isCorrect && (
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Answer Explanation & Golden Rule */}
        {isAnswered && (
          <div className="space-y-3 animate-in fade-in duration-200">
            <div className={`p-4 rounded-xl border text-xs sm:text-sm leading-relaxed ${
              isCurrentCorrect
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-100'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-900 dark:text-rose-100'
            }`}>
              <div className="font-bold mb-1 flex items-center gap-1.5">
                {isCurrentCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                <span>{isCurrentCorrect ? 'Correct!' : 'Incorrect'}</span>
              </div>
              <p className="mt-1">{current.explanation}</p>
              {current.explanationMath && <MathText math={current.explanationMath} />}
            </div>

            {/* Golden Rule Card */}
            <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-900 dark:text-blue-100 flex items-center space-x-3">
              <Sparkles className="w-5 h-5 text-blue-500 shrink-0" />
              <div>
                <span className="font-bold block text-[10px] uppercase text-blue-600 dark:text-blue-400">
                  CSEC Examination Golden Rule
                </span>
                <MathText math={current.goldenRule} className="font-mono font-bold mt-0.5" />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleNext}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white text-xs font-bold shadow-md hover:opacity-90 flex items-center space-x-2 transition-all cursor-pointer"
              >
                <span>{currentIndex === CHALLENGES.length - 1 ? 'Start Again' : 'Next Question'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
