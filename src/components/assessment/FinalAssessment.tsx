/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useProgress } from '../../context/ProgressContext';
import { useCelebration } from '../common/CelebrationContext';
import { MathText } from '../math/MathText';
import { 
  Award, CheckCircle2, AlertCircle, RotateCcw, ChevronLeft, ChevronRight, 
  HelpCircle, Lightbulb, Check, Bookmark, ArrowRight
} from 'lucide-react';
import { InteractiveCoordinateGrid } from '../math/InteractiveCoordinateGrid';

interface Question {
  id: string;
  topic: string;
  marks: number;
  question: string;
  math?: string;
  hint: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  diagramPolygon?: { x: number; y: number }[];
  imagePolygon?: { x: number; y: number }[];
}

const assessmentQuestions: Question[] = [
  {
    id: 'q1',
    topic: 'Translations',
    marks: 1,
    question: 'A triangle with vertices A(1, 1), B(4, 1), and C(1, 4) is translated by column vector',
    math: '\\begin{pmatrix} -3 \\\\ 4 \\end{pmatrix}',
    hint: 'Add the horizontal component -3 to every x-coordinate and vertical component 4 to every y-coordinate.',
    options: [
      "A'(-2, 5), B'(1, 5), C'(-2, 8)",
      "A'(4, 5), B'(7, 5), C'(4, 8)",
      "A'(-3, 4), B'(0, 4), C'(-3, 7)",
      "A'(-2, -3), B'(1, -3), C'(-2, 0)"
    ],
    correctIndex: 0,
    explanation: 'A(1, 1) becomes (1 + -3, 1 + 4) = (-2, 5). B(4, 1) becomes (1, 5). C(1, 4) becomes (-2, 8).',
    diagramPolygon: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 1, y: 4 }],
    imagePolygon: [{ x: -2, y: 5 }, { x: 1, y: 5 }, { x: -2, y: 8 }],
  },
  {
    id: 'q2',
    topic: 'Reflections',
    marks: 1,
    question: 'The point Q(-4, 3) is reflected in the line y = x. What are the coordinates of its image Q\'?',
    math: '(x, y) \\longrightarrow (y, x)',
    hint: 'Reflecting in the diagonal line y = x swaps the x and y coordinates of any point.',
    options: ['(4, -3)', '(3, -4)', '(-4, -3)', '(-3, 4)'],
    correctIndex: 1,
    explanation: 'Under reflection in the line y = x, (x, y) maps to (y, x). Thus Q(-4, 3) becomes Q\'(3, -4).',
  },
  {
    id: 'q3',
    topic: 'Rotations',
    marks: 1,
    question: 'Triangle T is rotated 90° anticlockwise about the origin (0, 0). Which single coordinate rule defines this transformation?',
    math: '(x, y) \\longrightarrow ?',
    hint: 'In a 90° anticlockwise turn about the origin, the x and y values swap, and the new x-coordinate takes the negative of the original y.',
    options: [
      '(x, y) → (-y, x)',
      '(x, y) → (y, -x)',
      '(x, y) → (-x, -y)',
      '(x, y) → (x, -y)'
    ],
    correctIndex: 0,
    explanation: 'A 90° anticlockwise rotation maps (x, y) → (-y, x). A 90° clockwise rotation maps to (y, -x).',
  },
  {
    id: 'q4',
    topic: 'Enlargements',
    marks: 1,
    question: 'A polygon with an area of 14 cm² is enlarged with a scale factor of k = -2 about the origin. What is the area of the transformed image?',
    math: '\\text{Area of Image} = k^2 \\times \\text{Area of Object}',
    hint: 'Area scales by the square of the scale factor: k². Note that (-2)² is positive 4.',
    options: ['-28 cm²', '28 cm²', '56 cm²', '196 cm²'],
    correctIndex: 2,
    explanation: 'Area scale factor is k² = (-2)² = 4. Transformed area = 14 cm² × 4 = 56 cm². Area is always positive.',
  },
  {
    id: 'q5',
    topic: 'Combined Transformations',
    marks: 1,
    question: 'Which pair of transformations always produces the same final image when its order is reversed?',
    hint: 'Vector addition is commutative, so two translations commute for any pair of vectors. Check whether the other listed pairs commute in general.',
    options: [
      'A translation followed by a reflection',
      'Two successive translations with different vectors',
      'A reflection in y = 0 followed by an enlargement',
      'A 90° rotation followed by a reflection'
    ],
    correctIndex: 1,
    explanation: 'Translations are commutative because vector addition is commutative: u + v = v + u. Order does not alter the final image.',
  },
];

export const FinalAssessment: React.FC = () => {
  const { saveQuizScore, toggleBookmark, isBookmarked, addIncorrectQuestion } = useProgress();
  const { celebrate } = useCelebration();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showHint, setShowHint] = useState<Record<number, boolean>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);

  const currentQ = assessmentQuestions[currentIndex];
  const totalQuestions = assessmentQuestions.length;
  const totalMarks = assessmentQuestions.reduce((sum, q) => sum + q.marks, 0);

  const handleSelectOption = (optIdx: number) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [currentIndex]: optIdx }));
  };

  const handleSubmitPaper = () => {
    let earnedMarks = 0;
    assessmentQuestions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) {
        earnedMarks += q.marks;
      } else {
        addIncorrectQuestion(q.id);
      }
    });
    if (earnedMarks > 0) celebrate();
    const percentage = Math.round((earnedMarks / totalMarks) * 100);
    setScore(percentage);
    setSubmitted(true);
    saveQuizScore('final_assessment', percentage);
  };

  const handleRetake = () => {
    setAnswers({});
    setShowHint({});
    setSubmitted(false);
    setCurrentIndex(0);
    setScore(0);
  };

  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-24 text-[var(--text)]">
      {/* Assessment Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-[var(--primary)] uppercase tracking-wider mb-1">
            <Award className="w-4 h-4" />
            <span>CSEC Transformations Practice · 5 Questions</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Final Mixed Assessment
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium mt-1">
            Practice points: {totalMarks}
          </p>
        </div>

        {!submitted && (
          <div className="text-right">
            <span className="text-xs text-[var(--muted)] block font-semibold">Question Progress</span>
            <span className="text-lg font-black text-[var(--primary)]">
              {currentIndex + 1} of {totalQuestions}
            </span>
          </div>
        )}
      </div>

      {!submitted ? (
        <div className="space-y-6">
          {/* Progress Bar */}
          <div className="w-full bg-[var(--surface-hover)] h-2 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] h-full transition-all duration-300" 
              style={{ width: `${progressPercent}%` }} 
            />
          </div>

          {/* Focused Question Card */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 rounded-full text-xs font-black bg-[var(--primary)]/10 text-[var(--primary)]">
                  Question {currentIndex + 1}
                </span>
                <span className="text-xs font-semibold text-[var(--muted)]">
                  Topic: {currentQ.topic}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-xs font-bold text-[var(--primary)] bg-[var(--surface-hover)] px-2.5 py-1 rounded-lg">
                  [{currentQ.marks} Point]
                </span>
                <button
                  onClick={() => toggleBookmark(currentQ.id)}
                  className={`p-1.5 rounded-lg border border-[var(--border)] transition-colors ${
                    isBookmarked(currentQ.id) ? 'text-amber-500 bg-amber-500/10' : 'text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                  title="Bookmark Question"
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Question Statement */}
            <div className="space-y-3">
              <p className="text-base sm:text-lg font-bold text-[var(--text)] leading-relaxed">
                {currentQ.question}
              </p>
              {currentQ.math && (
                <div className="p-4 rounded-2xl bg-[var(--surface-hover)] text-center font-mono text-base font-bold text-[var(--primary)] inline-block">
                  <MathText math={currentQ.math} display />
                </div>
              )}
            </div>

            {/* Diagram (if available) */}
            {currentQ.diagramPolygon && (
              <div className="flex justify-center p-4 bg-[var(--surface-hover)] rounded-2xl border border-[var(--border)]">
                <InteractiveCoordinateGrid
                  objectPolygon={currentQ.diagramPolygon}
                  imagePolygon={currentQ.imagePolygon}
                  width={380}
                  height={380}
                  gridMin={-4}
                  gridMax={8}
                />
              </div>
            )}

            {/* Hint Box (if requested) */}
            {showHint[currentIndex] && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border-l-4 border-amber-500 text-xs text-[var(--text)] font-medium animate-fadeIn">
                <strong className="block font-bold text-amber-700 dark:text-amber-400 mb-0.5">Examination Hint:</strong>
                {currentQ.hint}
              </div>
            )}

            {/* Multiple Choice Options */}
            <div className="space-y-3 pt-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] block">
                Select Your Answer:
              </label>
              <div className="space-y-2.5">
                {currentQ.options.map((opt, optIdx) => {
                  const isSelected = answers[currentIndex] === optIdx;
                  return (
                    <div
                      key={optIdx}
                      onClick={() => handleSelectOption(optIdx)}
                      className={`p-4 rounded-2xl border text-xs sm:text-sm cursor-pointer transition-all flex items-center justify-between ${
                        isSelected
                          ? 'border-[var(--primary)] bg-[var(--primary)]/10 font-bold text-[var(--primary)] shadow-xs'
                          : 'border-[var(--border)] hover:bg-[var(--surface-hover)] text-[var(--text)] font-medium'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                          isSelected ? 'bg-[var(--primary)] text-white' : 'bg-[var(--surface-hover)] text-[var(--muted)]'
                        }`}>
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-[var(--primary)]" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Actions Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--border)]">
              <button
                onClick={() => setShowHint(prev => ({ ...prev, [currentIndex]: !prev[currentIndex] }))}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[var(--surface-hover)] hover:bg-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] transition-colors"
              >
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>{showHint[currentIndex] ? 'Hide Hint' : 'Request Hint'}</span>
              </button>

              <div className="flex items-center space-x-3">
                <button
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--surface-hover)] border border-[var(--border)] disabled:opacity-40 text-[var(--text)] flex items-center space-x-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                {currentIndex < totalQuestions - 1 ? (
                  <button
                    onClick={() => setCurrentIndex(prev => Math.min(totalQuestions - 1, prev + 1))}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-white shadow-md hover:opacity-90 flex items-center space-x-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmitPaper}
                    className="px-6 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white shadow-lg hover:opacity-95"
                  >
                    Finish Practice
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Results & Review Panel */
        <div className="p-8 sm:p-12 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-md text-center space-y-8 animate-fadeIn">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
            <Award className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-black">Practice Complete</h2>
            <p className="text-sm text-[var(--muted)]">
              Your score reflects these five multiple-choice practice questions. It is not an official CXC mark or exam-readiness prediction.
            </p>
          </div>

          <div className="text-5xl font-black bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] bg-clip-text text-transparent">
            {score}%
          </div>

          <div className="max-w-md mx-auto p-4 rounded-2xl bg-[var(--surface-hover)] text-xs font-medium text-[var(--text)]">
            {score >= 70 
              ? '🎉 Strong result on this practice set. Keep practising with a wider range of transformation questions.' 
              : '📚 Review the explanations below and revisit your weaker transformation subtopics before retaking the assessment.'}
          </div>

          {/* Solutions Breakdown */}
          <div className="text-left space-y-4 max-w-3xl mx-auto pt-6 border-t border-[var(--border)]">
            <h3 className="font-black text-base">Step-by-Step Question Review</h3>
            {assessmentQuestions.map((q, idx) => {
              const userAns = answers[idx];
              const isCorrect = userAns === q.correctIndex;

              return (
                <div key={q.id} className="p-5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-[var(--text)]">Q{idx + 1}. {q.topic}</span>
                    <span className={isCorrect ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
                      {isCorrect ? `+${q.marks} Point` : '0 Points'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text)] font-semibold">{q.question}</p>
                  <div className={`p-3 rounded-xl text-xs font-bold ${
                    isCorrect ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  }`}>
                    {isCorrect ? '✅ Correct: ' : '❌ Incorrect. Correct solution: '}
                    {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={handleRetake}
            className="px-8 py-3 rounded-2xl font-bold text-xs bg-[var(--primary)] text-white shadow-md hover:opacity-90 inline-flex items-center space-x-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Practice Again</span>
          </button>
        </div>
      )}
    </div>
  );
};
