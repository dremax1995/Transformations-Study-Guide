/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  CheckCircle2, ChevronLeft, ChevronRight, HelpCircle, AlertTriangle, 
  Lightbulb, Check, ArrowRight, Eye, ShieldCheck, Sparkles, Volume2, Youtube 
} from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { useCelebration } from './CelebrationContext';
import { MathText } from '../math/MathText';

const renderVectorNotation = (text: string, formatBarePairs = false): React.ReactNode => {
  const pattern = formatBarePairs
    ? /\(?(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)\)?(?:ᵀ)?/g
    : /\b((?:(?:translation|inverse|forward|reverse|column)\s+)?vector)\s*(?:(?:is|=|by|of|:)\s*)?\(?(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)\)?(?:ᵀ)?/gi;
  const pieces: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text)) !== null) {
    pieces.push(text.slice(lastIndex, match.index));
    const x = match[formatBarePairs ? 1 : 2];
    const y = match[formatBarePairs ? 2 : 3];
    const vectorMath = "\\begin{pmatrix} " + x + " \\\\ " + y + " \\end{pmatrix}";
    if (!formatBarePairs) pieces.push(match[1] + " ");
    pieces.push(<MathText key={key++} math={vectorMath} />);
    lastIndex = match.index + match[0].length;
  }
  if (!key) return text;
  pieces.push(text.slice(lastIndex));
  return <>{pieces}</>;
};

const lessonVideoFor = (lessonId: string) => {
  if (lessonId.startsWith('trans-')) return { title: 'Translations', url: 'https://www.youtube.com/watch?v=KBsM2nLChrk' };
  if (lessonId.startsWith('ref-')) return { title: 'Reflections', url: 'https://www.youtube.com/watch?v=GOR--JqCRA0' };
  if (lessonId.startsWith('rot-')) return { title: 'Rotations', url: 'https://www.youtube.com/watch?v=Fs4Cr5JRT04' };
  if (lessonId.startsWith('enl-')) return { title: 'Enlargements', url: 'https://www.youtube.com/watch?v=0JLw4dOlvHg' };
  return { title: 'All four transformations', url: 'https://www.youtube.com/watch?v=qMuc-nWCVaI' };
};

export interface QuizQuestion {
  question: string;
  math?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface LessonTemplateProps {
  lessonId: string;
  title: string;
  subtitle: string;
  whatYouWillLearn: string[];
  conceptExplanation: string;
  conceptMath?: string;
  properties?: string[];
  interactiveComponent?: React.ReactNode;
  graphCanDrag?: boolean;
  guidedExample?: {
    problemStatement: string;
    steps: { title: string; explanation: string; math?: string }[];
  };
  examApproach?: string[];
  commonMistakes?: { mistake: string; correction: string }[];
  quizQuestions?: QuizQuestion[];
  prevPath?: string;
  nextPath?: string;
  onNavigate: (path: string) => void;
}

export const LessonTemplate: React.FC<LessonTemplateProps> = ({
  lessonId,
  title,
  subtitle,
  whatYouWillLearn,
  conceptExplanation,
  conceptMath,
  properties,
  interactiveComponent,
  graphCanDrag = true,
  guidedExample,
  examApproach,
  commonMistakes,
  quizQuestions,
  prevPath,
  nextPath,
  onNavigate,
}) => {
  const { isLessonComplete, markLessonComplete, saveQuizScore } = useProgress();
  const { celebrate } = useCelebration();

  const [revealedSteps, setRevealedSteps] = useState<number>(-1);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  const completed = isLessonComplete(lessonId);
  const lessonVideo = lessonVideoFor(lessonId);

  const handleQuizSubmit = () => {
    if (!quizQuestions) return;
    let correctCount = 0;
    quizQuestions.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correctIndex) {
        correctCount++;
      }
    });
    const percentage = Math.round((correctCount / quizQuestions.length) * 100);
    setQuizScore(percentage);
    setQuizSubmitted(true);
    saveQuizScore(lessonId, percentage);
    if (correctCount > 0) celebrate();
    if (percentage >= 70) {
      markLessonComplete(lessonId);
    }
  };

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto">
      {/* 1. Page Heading with Gradient & Status */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--primary)]/10 text-[var(--primary)]">
              CSEC maths lesson
            </span>
            {completed && (
              <span className="flex items-center space-x-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Completed</span>
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] bg-clip-text text-transparent">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-[var(--muted)] font-medium leading-relaxed">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" disabled title="Audio guide coming soon" className="px-4 py-2.5 rounded-2xl text-xs font-bold border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--muted)] opacity-75 flex items-center gap-2 cursor-not-allowed">
            <Volume2 className="h-4 w-4" />
            <span>Listen</span>
            <span className="text-[10px] font-medium">Coming soon</span>
          </button>
          <button
            onClick={() => markLessonComplete(lessonId)}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-md flex items-center space-x-2 shrink-0 ${
              completed
                ? 'bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white'
                : 'bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{completed ? 'Marked Completed' : 'Mark as Completed'}</span>
          </button>
        </div>
      </div>

      {/* 2. Responsive Two-Column Layout (58% Theory/Examples, 42% Interactive Visual) */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (58%): Learning Content, Examples, Strategy, Mistakes */}
        <div className="lg:col-span-7 space-y-8">
          {/* A. By the end, you can */}
          <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-3">
            <h2 className="text-base font-black flex items-center space-x-2 text-[var(--text)]">
              <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Learning Objectives</span>
            </h2>
            <ul className="space-y-2">
              {whatYouWillLearn.map((item, idx) => (
                <li key={idx} className="flex items-start space-x-2.5 text-xs sm:text-sm text-[var(--text)] font-medium">
                  <Check className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* B. Key idea */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-lg font-black flex items-center space-x-2 text-[var(--text)]">
              <HelpCircle className="w-5 h-5 text-[var(--primary)] shrink-0" />
              <span>Understanding the Concept</span>
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text)] font-normal">
              {conceptExplanation}
            </p>
            {conceptMath && (
              <div className="p-5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-center font-mono text-base font-bold text-[var(--primary)]">
                <MathText math={conceptMath} display />
              </div>
            )}
          </div>

          {/* C. What to remember (if provided) */}
          {properties && properties.length > 0 && (
            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-3">
              <h2 className="text-base font-black flex items-center space-x-2 text-[var(--text)]">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Key Properties</span>
              </h2>
              <ul className="grid sm:grid-cols-2 gap-2.5">
                {properties.map((prop, idx) => (
                  <li key={idx} className="flex items-center space-x-2 text-xs font-semibold text-[var(--text)] p-2.5 rounded-xl bg-[var(--surface-hover)]">
                    <span className="w-2 h-2 rounded-full bg-[var(--primary)] shrink-0" />
                    <span>{prop}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* D. Guided Examination Example (Progressive Reveal) */}
          {guidedExample && (
            <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-6">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-[var(--primary)]">
                  Exam-style question
                </span>
                <h2 className="text-lg font-black text-[var(--text)]">
                  Example question and answer
                </h2>
              </div>

              <div className="p-5 rounded-2xl bg-amber-500/10 border-l-4 border-amber-500 text-xs sm:text-sm">
                <strong className="block font-bold text-amber-700 dark:text-amber-400 mb-1">Problem Statement:</strong>
                <span className="text-[var(--text)] font-medium">{renderVectorNotation(guidedExample.problemStatement)}</span>
              </div>

              <div className="space-y-3">
                {guidedExample.steps.map((step, idx) => {
                  const isVisible = idx <= revealedSteps;
                  if (!isVisible) return null;

                  return (
                    <div key={idx} className="p-5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] animate-fadeIn space-y-1.5">
                      <span className="text-xs font-black uppercase tracking-wider text-[var(--primary)] block">
                        Step {idx + 1}: {step.title}
                      </span>
                      <p className="text-xs sm:text-sm text-[var(--text)] font-medium leading-relaxed">
                        {renderVectorNotation(step.explanation)}
                      </p>
                      {step.math && (
                        <div className="pt-1.5 font-mono text-xs sm:text-sm font-bold text-[var(--primary)]">
                          <MathText math={step.math} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {revealedSteps < guidedExample.steps.length - 1 && (
                <div className="text-center pt-2">
                  <button
                    onClick={() => setRevealedSteps(prev => Math.min(guidedExample.steps.length - 1, prev + 1))}
                    className="px-6 py-2.5 rounded-xl font-bold text-xs bg-[var(--primary)] text-white shadow-md hover:opacity-90 transition-all"
                  >
                    {revealedSteps === -1 ? 'Reveal Step 1' : `Reveal Step ${revealedSteps + 2}`}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* E. How to Approach Exam Questions & Common Mistakes */}
          <div className="grid sm:grid-cols-2 gap-6">
            {examApproach && (
              <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-3">
                <h3 className="text-sm font-black text-[var(--text)]">How to solve it</h3>
                <ol className="space-y-2 text-xs font-medium text-[var(--text)]">
                  {examApproach.map((item, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] flex items-center justify-center font-bold shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {commonMistakes && (
              <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-3">
                <h3 className="text-sm font-black text-rose-600 dark:text-rose-400 flex items-center space-x-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Common mistakes</span>
                </h3>
                <div className="space-y-2">
                  {commonMistakes.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-rose-500/10 border-l-2 border-rose-500 text-xs">
                      <div className="font-bold text-rose-700 dark:text-rose-300">❌ {item.mistake}</div>
                      <div className="text-[var(--text)] mt-0.5"><strong className="text-[var(--primary)]">Fix:</strong> {item.correction}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (42%): Prominent Interactive Coordinate Plane & Practice */}
        <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-24">
          <a
            href={lessonVideo.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition-colors hover:border-[var(--primary)]"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-400">
                <Youtube className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-xs font-bold text-[var(--muted)]">Watch a short video</span>
                <span className="mt-0.5 block text-sm font-black text-[var(--text)]">{lessonVideo.title}</span>
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted)]" />
          </a>

          {/* Prominent Visual Exploration / Coordinate Workspace */}
          {interactiveComponent && (
            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-black flex items-center space-x-2">
                  <Eye className="w-4 h-4 text-[var(--primary)]" />
                  <span>{graphCanDrag ? 'Visual Exploration' : 'Graph Example'}</span>
                </h2>
                <span className="text-xs font-bold text-[var(--muted)]">{graphCanDrag ? 'Interactive Plane' : 'Diagram'}</span>
              </div>
              <div className="flex justify-center">
                {React.isValidElement(interactiveComponent)
                  ? React.cloneElement(interactiveComponent as React.ReactElement<{ interactive?: boolean }>, { interactive: graphCanDrag })
                  : interactiveComponent}
              </div>
            </div>
          )}

          {/* Try it (Quiz Section) */}
          {quizQuestions && quizQuestions.length > 0 && (
            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <h3 className="text-base font-black">Test Your Understanding</h3>
                <span className="text-xs font-bold text-[var(--primary)]">{quizQuestions.length} Questions</span>
              </div>

              <div className="space-y-6">
                {quizQuestions.map((q, qIdx) => {
                  const selectedOpt = quizAnswers[qIdx];
                  const isCorrect = selectedOpt === q.correctIndex;

                  return (
                    <div key={qIdx} className="space-y-3">
                      <p className="font-bold text-xs sm:text-sm text-[var(--text)]">
                        Q{qIdx + 1}. {renderVectorNotation(q.question)} {q.math && <MathText math={q.math} />}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => (
                          <label
                            key={optIdx}
                            className={`flex items-center space-x-2.5 p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                              selectedOpt === optIdx
                                ? 'border-[var(--primary)] bg-[var(--primary)]/10 font-bold text-[var(--primary)]'
                                : 'border-[var(--border)] hover:bg-[var(--surface-hover)] text-[var(--text)]'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`quiz-${qIdx}`}
                              checked={selectedOpt === optIdx}
                              onChange={() => setQuizAnswers(prev => ({ ...prev, [qIdx]: optIdx }))}
                              className="accent-[var(--primary)]"
                            />
                            <span>{renderVectorNotation(opt, /(?:which|what)(?:\\s+is)?\\s+(?:the\\s+)?(?:translation\\s+)?vector\\b|vector notation|translation vector/i.test(q.question))}</span>
                          </label>
                        ))}
                      </div>

                      {quizSubmitted && (
                        <div className={`p-3 rounded-xl text-xs font-bold ${
                          isCorrect ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}>
                          {isCorrect ? '✅ Correct! ' : '❌ Incorrect. '}
                          {renderVectorNotation(q.explanation)}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="pt-2">
                  {!quizSubmitted ? (
                    <button
                      onClick={handleQuizSubmit}
                      className="w-full py-3 rounded-xl font-bold text-xs bg-[var(--primary)] text-white shadow-md hover:opacity-90 transition-all"
                    >
                      Check Answers
                    </button>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs">
                        Your score: <span className={quizScore >= 70 ? 'text-emerald-600' : 'text-rose-600'}>{quizScore}%</span>
                      </span>
                      <button
                        onClick={() => setQuizSubmitted(false)}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)]"
                      >
                        Try Again
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. Lesson Footer Navigation */}
      <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex items-center justify-between">
        {prevPath ? (
          <button
            onClick={() => onNavigate(prevPath)}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--surface-hover)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text)] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous Lesson</span>
          </button>
        ) : <div />}

        {nextPath && (
          <button
            onClick={() => onNavigate(nextPath)}
            className="flex items-center space-x-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white shadow-md hover:opacity-95 transition-all"
          >
            <span>Next Lesson</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
