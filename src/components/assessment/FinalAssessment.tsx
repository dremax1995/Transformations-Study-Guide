/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { useProgress } from '../../context/ProgressContext';
import { useCelebration } from '../common/CelebrationContext';
import { MathText } from '../math/MathText';
import { RichMathText } from '../math/RichMathText';
import { InteractiveCoordinateGrid } from '../math/InteractiveCoordinateGrid';
import { SignedNumberInput } from '../common/SignedNumberInput';
import {
  ASSESSMENT_BANK,
  ASSESSMENT_TOPICS,
  AssessmentQuestion,
  AssessmentTopicId,
  pickRandomMixedAssessment,
} from '../../data/assessmentBank';
import { Point } from '../../engine/mathEngine';
import {
  Award,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Check,
  Bookmark,
  Shuffle,
  ArrowLeft,
  ClipboardList,
} from 'lucide-react';

type SessionMode = 'hub' | 'topic' | 'mixed';

interface AnswerRecord {
  optionIndex?: number;
  vecX?: string;
  vecY?: string;
  coordX?: string;
  coordY?: string;
  numVal?: string;
  plotted?: Point | null;
}

const isQuestionCorrect = (q: AssessmentQuestion, ans?: AnswerRecord): boolean => {
  if (!ans) return false;
  switch (q.format) {
    case 'mcq':
      return ans.optionIndex === q.correctIndex;
    case 'vector':
      return (
        q.expectedVector !== undefined &&
        (ans.vecX ?? '').trim() !== '' &&
        (ans.vecY ?? '').trim() !== '' &&
        Number(ans.vecX) === q.expectedVector[0] &&
        Number(ans.vecY) === q.expectedVector[1]
      );
    case 'coord':
      return (
        q.expectedCoord !== undefined &&
        (ans.coordX ?? '').trim() !== '' &&
        (ans.coordY ?? '').trim() !== '' &&
        Number(ans.coordX) === q.expectedCoord[0] &&
        Number(ans.coordY) === q.expectedCoord[1]
      );
    case 'number': {
      if (q.expectedNumber === undefined || (ans.numVal ?? '').trim() === '') return false;
      const val = Number(ans.numVal);
      return Number.isFinite(val) && Math.abs(val - q.expectedNumber) <= (q.tolerance ?? 0.01);
    }
    case 'plot-point':
      return (
        q.expectedPoint !== undefined &&
        ans.plotted !== undefined &&
        ans.plotted !== null &&
        ans.plotted.x === q.expectedPoint.x &&
        ans.plotted.y === q.expectedPoint.y
      );
  }
};

export const FinalAssessment: React.FC = () => {
  const { saveQuizScore, toggleBookmark, isBookmarked, addIncorrectQuestion, quizScores } = useProgress();
  const { celebrate } = useCelebration();

  const [mode, setMode] = useState<SessionMode>('hub');
  const [activeTopic, setActiveTopic] = useState<AssessmentTopicId>('translations');
  const [mixedSeed, setMixedSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerRecord>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [earnedPercent, setEarnedPercent] = useState(0);

  const questions = useMemo<AssessmentQuestion[]>(() => {
    if (mode === 'topic') {
      return ASSESSMENT_BANK.filter(q => q.topic === activeTopic);
    }
    if (mode === 'mixed') {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      return pickRandomMixedAssessment(10);
    }
    return [];
  }, [mode, activeTopic, mixedSeed]);

  const startTopic = (topicId: AssessmentTopicId) => {
    setActiveTopic(topicId);
    setMode('topic');
    setCurrentIndex(0);
    setAnswers({});
    setShowHint({});
    setSubmitted(false);
  };

  const startMixed = () => {
    setMixedSeed(s => s + 1);
    setMode('mixed');
    setCurrentIndex(0);
    setAnswers({});
    setShowHint({});
    setSubmitted(false);
  };

  const updateAnswer = (qId: string, patch: Partial<AnswerRecord>) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qId]: { ...prev[qId], ...patch } }));
  };

  const handleSubmit = () => {
    const totalMarks = questions.reduce((s, q) => s + q.marks, 0) || 1;
    let earned = 0;
    questions.forEach(q => {
      if (isQuestionCorrect(q, answers[q.id])) {
        earned += q.marks;
      } else {
        addIncorrectQuestion(q.id);
      }
    });
    const pct = Math.round((earned / totalMarks) * 100);
    setEarnedPercent(pct);
    setSubmitted(true);
    if (earned > 0) celebrate();
    const scoreKey = mode === 'mixed' ? 'final_assessment' : `assessment_${activeTopic}`;
    saveQuizScore(scoreKey, pct);
  };

  // Hub view: choose Topic Assessment or Final Mixed Assessment
  if (mode === 'hub') {
    const finalScore = quizScores['final_assessment'];
    return (
      <div className="space-y-8 max-w-6xl mx-auto pb-24 text-[var(--text)]">
        <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 text-xs font-bold text-[var(--primary)] uppercase tracking-wider">
              <Award className="w-4 h-4" />
              <span>50-Question Verified Assessment Bank</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Summative Assessments</h1>
            <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
              Test your mastery with 10-question topic assessments or take a random 10-question Final Mixed Assessment covering all four transformations and combined moves. Question formats include multiple choice, column vectors, coordinate inputs, numeric working and interactive grid plotting.
            </p>
          </div>
          <button
            type="button"
            onClick={startMixed}
            className="px-6 py-3.5 rounded-2xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold shadow-md hover:opacity-95 inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
            <span>Start Final Mixed Assessment</span>
          </button>
        </div>

        {/* Highlight card for Final Mixed Assessment */}
        <div className="p-6 rounded-3xl bg-gradient-to-r from-[var(--primary)]/10 to-[var(--secondary)]/10 border border-[var(--primary)]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-black text-[var(--text)]">Final Mixed Summative Assessment</h2>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              Draws 10 random questions (2 from each topic) from the 50-question bank every time you start.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {finalScore !== undefined && (
              <span className="px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-black text-[var(--primary)]">
                Best: {finalScore}%
              </span>
            )}
            <button
              type="button"
              onClick={startMixed}
              className="px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold shadow-sm hover:opacity-95 cursor-pointer"
            >
              {finalScore !== undefined ? 'Retake Random Mix' : 'Begin Mixed Test'}
            </button>
          </div>
        </div>

        {/* Topic Assessments Grid */}
        <div className="space-y-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-[var(--muted)] flex items-center gap-2">
            <ClipboardList className="w-4 h-4" />
            <span>Topic Assessments (10 Questions Each)</span>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ASSESSMENT_TOPICS.map(topic => {
              const best = quizScores[`assessment_${topic.id}`];
              return (
                <div
                  key={topic.id}
                  className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-black text-[var(--text)]">{topic.label}</h3>
                      {best !== undefined && (
                        <span className="text-[11px] font-black px-2 py-0.5 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)]">
                          {best}%
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--muted)] leading-relaxed">{topic.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startTopic(topic.id)}
                    className="w-full py-2.5 rounded-xl bg-[var(--surface-hover)] hover:bg-[var(--primary)] hover:text-white border border-[var(--border)] text-xs font-bold transition-colors cursor-pointer"
                  >
                    Start {topic.label} Test
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const currentAns = answers[currentQ.id] ?? {};
  const totalQuestions = questions.length;
  const totalMarks = questions.reduce((s, q) => s + q.marks, 0);
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const sessionTitle =
    mode === 'mixed'
      ? 'Final Mixed Summative Assessment'
      : `${ASSESSMENT_TOPICS.find(t => t.id === activeTopic)?.label ?? ''} Assessment`;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-24 text-[var(--text)]">
      {/* Header */}
      <div className="p-5 sm:p-7 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setMode('hub')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--muted)] hover:text-[var(--primary)] cursor-pointer mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Summative Assessments</span>
          </button>
          <h1 className="text-xl sm:text-3xl font-black tracking-tight">{sessionTitle}</h1>
          <p className="text-xs text-[var(--muted)] font-semibold">
            {totalQuestions} Questions · {totalMarks} Marks
          </p>
        </div>
        {!submitted && (
          <div className="text-right">
            <span className="text-[11px] text-[var(--muted)] block font-semibold">Progress</span>
            <span className="text-lg font-black text-[var(--primary)]">
              {currentIndex + 1} of {totalQuestions}
            </span>
          </div>
        )}
      </div>

      {!submitted ? (
        <div className="space-y-6">
          <div className="w-full bg-[var(--surface-hover)] h-2 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] h-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-black bg-[var(--primary)]/10 text-[var(--primary)]">
                  Question {currentIndex + 1}
                </span>
                <span className="text-xs font-semibold text-[var(--muted)]">{currentQ.topicLabel}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[var(--primary)] bg-[var(--surface-hover)] px-2.5 py-1 rounded-lg">
                  [{currentQ.marks} {currentQ.marks === 1 ? 'mark' : 'marks'}]
                </span>
                <button
                  type="button"
                  onClick={() => toggleBookmark(currentQ.id)}
                  className={`p-1.5 rounded-lg border border-[var(--border)] transition-colors cursor-pointer ${
                    isBookmarked(currentQ.id) ? 'text-amber-500 bg-amber-500/10' : 'text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                  title="Bookmark Question"
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-base sm:text-lg font-bold text-[var(--text)] leading-relaxed">
                <RichMathText text={currentQ.prompt} />
              </p>
              {currentQ.math && (
                <div className="p-4 rounded-2xl bg-[var(--surface-hover)] text-center font-mono text-base font-bold text-[var(--primary)] inline-block">
                  <MathText math={currentQ.math} display />
                </div>
              )}
            </div>

            {/* Optional interactive plotting grid */}
            {currentQ.format === 'plot-point' && (
              <div className="flex flex-col items-center p-4 bg-[var(--surface-hover)] rounded-2xl border border-[var(--border)] gap-2">
                <InteractiveCoordinateGrid
                  objectPolygon={currentQ.objectPolygon}
                  imagePolygon={currentAns.plotted ? [currentAns.plotted] : undefined}
                  objectLabel={currentQ.objectLabel}
                  imageLabel="Your Point"
                  objectVertexLabels={currentQ.objectVertexLabels}
                  imageVertexLabels={currentQ.imageVertexLabels}
                  mirrorLine={currentQ.mirrorLine}
                  centrePoint={currentQ.centrePoint}
                  centreLabel={currentQ.centreLabel}
                  vector={currentQ.vector}
                  showObjectCoordinates={true}
                  onPlotPoint={
                    currentQ.format === 'plot-point'
                      ? pt => updateAnswer(currentQ.id, { plotted: pt })
                      : undefined
                  }
                  gridSnap={true}
                  width={390}
                  height={370}
                  gridMin={currentQ.gridMin ?? -5}
                  gridMax={currentQ.gridMax ?? 6}
                />
                {currentQ.format === 'plot-point' && (
                  <p className="text-xs font-bold text-[var(--muted)]">
                    {currentAns.plotted
                      ? `Plotted: (${currentAns.plotted.x}, ${currentAns.plotted.y}). Click another grid intersection to move it.`
                      : 'Click the exact grid intersection to plot your answer.'}
                  </p>
                )}
              </div>
            )}

            {/* Answer Controls by Format */}
            {currentQ.format === 'mcq' && currentQ.options && (
              <div className="space-y-2.5">
                {currentQ.options.map((opt, optIdx) => {
                  const isSelected = currentAns.optionIndex === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => updateAnswer(currentQ.id, { optionIndex: optIdx })}
                      className={`w-full p-4 rounded-2xl border text-xs sm:text-sm text-left cursor-pointer transition-all flex items-center justify-between ${
                        isSelected
                          ? 'border-[var(--primary)] bg-[var(--primary)]/10 font-bold text-[var(--primary)] shadow-xs'
                          : 'border-[var(--border)] hover:bg-[var(--surface-hover)] text-[var(--text)] font-medium'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                            isSelected ? 'bg-[var(--primary)] text-white' : 'bg-[var(--surface-hover)] text-[var(--muted)]'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <RichMathText text={opt} />
                      </span>
                      {isSelected && <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}

            {currentQ.format === 'vector' && (
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-[var(--muted)]">Column vector:</span>
                <div className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="text-4xl leading-none text-[var(--muted)]">(</span>
                  <div className="flex flex-col gap-1.5 w-24">
                    <SignedNumberInput
                      step="any"
                      aria-label="Horizontal x component"
                      placeholder="x"
                      value={currentAns.vecX ?? ''}
                      onChange={value => updateAnswer(currentQ.id, { vecX: value })}
                      containerClassName="bg-[var(--surface-hover)]"
                      className="p-2 text-center font-mono font-bold text-[var(--text)]"
                    />
                    <SignedNumberInput
                      step="any"
                      aria-label="Vertical y component"
                      placeholder="y"
                      value={currentAns.vecY ?? ''}
                      onChange={value => updateAnswer(currentQ.id, { vecY: value })}
                      containerClassName="bg-[var(--surface-hover)]"
                      className="p-2 text-center font-mono font-bold text-[var(--text)]"
                    />
                  </div>
                  <span aria-hidden="true" className="text-4xl leading-none text-[var(--muted)]">)</span>
                </div>
              </div>
            )}

            {currentQ.format === 'coord' && (
              <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                <span className="text-xs text-[var(--muted)] mr-1">Coordinates:</span>
                <span>(</span>
                <div className="w-24">
                  <SignedNumberInput
                    step="any"
                    aria-label="x coordinate"
                    placeholder="x"
                    value={currentAns.coordX ?? ''}
                    onChange={value => updateAnswer(currentQ.id, { coordX: value })}
                    containerClassName="bg-[var(--surface-hover)]"
                    className="p-2 text-center font-mono font-bold text-[var(--text)]"
                  />
                </div>
                <span>,</span>
                <div className="w-24">
                  <SignedNumberInput
                    step="any"
                    aria-label="y coordinate"
                    placeholder="y"
                    value={currentAns.coordY ?? ''}
                    onChange={value => updateAnswer(currentQ.id, { coordY: value })}
                    containerClassName="bg-[var(--surface-hover)]"
                    className="p-2 text-center font-mono font-bold text-[var(--text)]"
                  />
                </div>
                <span>)</span>
              </div>
            )}

            {currentQ.format === 'number' && (
              <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                <span>{currentQ.numberLabel ?? 'Answer ='}</span>
                <div className="w-28">
                  <SignedNumberInput
                    step="any"
                    aria-label={currentQ.numberLabel ?? 'Numeric answer'}
                    value={currentAns.numVal ?? ''}
                    onChange={value => updateAnswer(currentQ.id, { numVal: value })}
                    containerClassName="bg-[var(--surface-hover)]"
                    className="p-2 text-center font-mono font-bold text-[var(--text)]"
                  />
                </div>
                {currentQ.numberUnit && <span className="text-[var(--muted)]">{currentQ.numberUnit}</span>}
              </div>
            )}

            {showHint[currentQ.id] && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border-l-4 border-amber-500 text-xs text-[var(--text)] font-medium">
                <strong className="block font-bold text-amber-700 dark:text-amber-400 mb-0.5">Hint:</strong>
                {currentQ.hint}
              </div>
            )}

            {/* Navigation Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setShowHint(prev => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[var(--surface-hover)] hover:bg-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
              >
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>{showHint[currentQ.id] ? 'Hide Hint' : 'Hint'}</span>
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--surface-hover)] border border-[var(--border)] disabled:opacity-40 text-[var(--text)] flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                {currentIndex < totalQuestions - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex(i => Math.min(totalQuestions - 1, i + 1))}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-white shadow-md hover:opacity-90 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="px-6 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white shadow-lg hover:opacity-95 cursor-pointer"
                  >
                    Submit Assessment
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Results Breakdown */
        <div className="p-6 sm:p-10 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-md text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
            <Award className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-black">Assessment Complete</h2>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              Review every worked solution below. Missed questions are saved to your mistake bank.
            </p>
          </div>
          <div className="text-5xl font-black bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] bg-clip-text text-transparent">
            {earnedPercent}%
          </div>

          <div className="text-left space-y-3 max-w-3xl mx-auto pt-4 border-t border-[var(--border)]">
            {questions.map((q, idx) => {
              const ok = isQuestionCorrect(q, answers[q.id]);
              return (
                <div key={q.id} className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span>Q{idx + 1}. {q.topicLabel}</span>
                    <span className={ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                      {ok ? `+${q.marks} / ${q.marks}` : `0 / ${q.marks}`}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text)] font-semibold">
                    <RichMathText text={q.prompt} />
                  </p>
                  <div className={`p-2.5 rounded-xl text-xs font-semibold flex items-start gap-2 ${
                    ok ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200' : 'bg-rose-500/10 text-rose-800 dark:text-rose-200'
                  }`}>
                    {ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                    <span>{q.explanation}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => (mode === 'mixed' ? startMixed() : startTopic(activeTopic))}
              className="px-6 py-3 rounded-2xl font-bold text-xs bg-[var(--primary)] text-white shadow-md hover:opacity-90 inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{mode === 'mixed' ? 'Try New Random Mix' : 'Retake Topic Test'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('hub')}
              className="px-6 py-3 rounded-2xl font-bold text-xs bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] cursor-pointer"
            >
              All Assessments
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
