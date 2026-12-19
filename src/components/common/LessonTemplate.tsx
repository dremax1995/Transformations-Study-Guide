/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2, ChevronLeft, ChevronRight, HelpCircle, AlertTriangle,
  Lightbulb, Check, ArrowRight, Eye, ShieldCheck, Volume2, Square, Youtube,
  Play, Pause, SkipBack, SkipForward
} from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { useCelebration } from './CelebrationContext';
import { MathText } from '../math/MathText';
import { RichMathText } from '../math/RichMathText';
import { useSpeechNarration } from '../../utils/speech';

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
  conceptVisuals?: React.ReactNode;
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
  conceptVisuals,
  properties,
  interactiveComponent,
  graphCanDrag = false,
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
  const { activeClipId, isSupported, toggleSpeech } = useSpeechNarration(lessonId);

  const [revealedSteps, setRevealedSteps] = useState<number>(0);
  const [isExamplePlaying, setIsExamplePlaying] = useState<boolean>(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  // Reset progressive worked-example steps and quiz answers when navigating to another lesson
  useEffect(() => {
    setRevealedSteps(0);
    setIsExamplePlaying(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
  }, [lessonId]);

  useEffect(() => {
    let timer: number | null = null;
    if (isExamplePlaying && guidedExample) {
      timer = window.setInterval(() => {
        setRevealedSteps(prev => {
          if (prev >= guidedExample.steps.length - 1) {
            setIsExamplePlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 4000);
    }
    return () => {
      if (timer !== null) clearInterval(timer);
    };
  }, [isExamplePlaying, guidedExample]);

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

  const renderAudioButton = (clipId: string, script: string, label = 'Listen') => {
    const isPlaying = activeClipId === clipId;
    return (
      <button
        type="button"
        onClick={() => toggleSpeech(clipId, script)}
        disabled={!isSupported}
        aria-pressed={isPlaying}
        title={isSupported ? (isPlaying ? 'Stop audio' : 'Listen to explanation') : 'Audio playback is unavailable in this browser'}
        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors shrink-0 ${
          isPlaying
            ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary)]'
            : 'border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)] hover:border-[var(--primary)]'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {isPlaying ? (
          <>
            <Square className="h-3.5 w-3.5 text-[var(--primary)] fill-[var(--primary)]" />
            <span>Stop</span>
          </>
        ) : (
          <>
            <Volume2 className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>{label}</span>
          </>
        )}
      </button>
    );
  };

  const isVectorQuestion = (question: string) =>
    /\b(?:which|what)(?:\s+is)?\s+(?:the\s+)?(?:translation\s+)?vector\b|vector notation|translation vector|column\s+vector/i.test(question);

  const headerSpeechScript = `${title}. ${subtitle}. Learning objectives: ${whatYouWillLearn.join('. ')}`;
  const conceptSpeechScript = `${conceptExplanation}. ${properties?.length ? `Key properties: ${properties.join('. ')}` : ''}`;
  const exampleSpeechScript = guidedExample
    ? `Example question. ${guidedExample.problemStatement}. ${guidedExample.steps
        .filter((_, idx) => idx <= revealedSteps)
        .map((s, idx) => `Step ${idx + 1}: ${s.title}. ${s.explanation} ${s.math ?? ''}`)
        .join(' ')}`
    : '';
  const quizSpeechScript = quizQuestions
    ? quizQuestions.map((q, idx) => `Question ${idx + 1}. ${q.question} ${q.math ?? ''}`).join('. ')
    : '';

  return (
    <div className="space-y-8 pb-20 max-w-7xl mx-auto">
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
            <RichMathText text={subtitle} />
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {renderAudioButton('header-overview', headerSpeechScript, 'Listen')}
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

      {/* 2. Core Explanation & Objectives */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Understanding the Concept + Key Properties */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-black flex items-center space-x-2 text-[var(--text)]">
                <HelpCircle className="w-5 h-5 text-[var(--primary)] shrink-0" />
                <span>Understanding the Concept</span>
              </h2>
              {renderAudioButton('concept', conceptSpeechScript)}
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text)] font-normal">
              <RichMathText text={conceptExplanation} />
            </p>
            {conceptVisuals}
            {conceptMath && (
              <div className="p-5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-center font-mono text-base font-bold text-[var(--primary)] overflow-x-auto">
                <MathText math={conceptMath} display />
              </div>
            )}
          </div>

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
                    <span><RichMathText text={prop} /></span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Learning Objectives + Video */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-3">
            <h2 className="text-base font-black flex items-center space-x-2 text-[var(--text)]">
              <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Learning Objectives</span>
            </h2>
            <ul className="space-y-2">
              {whatYouWillLearn.map((item, idx) => (
                <li key={idx} className="flex items-start space-x-2.5 text-xs sm:text-sm text-[var(--text)] font-medium">
                  <Check className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
                  <span><RichMathText text={item} /></span>
                </li>
              ))}
            </ul>
          </div>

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
        </div>
      </div>

      {/* 3. Paired Visual Workspace: Coordinate Graph directly beside Example & Quiz */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {interactiveComponent && (
          <div className="lg:col-span-6 lg:sticky lg:top-24 p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-4">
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

        <div className={`${interactiveComponent ? 'lg:col-span-6' : 'lg:col-span-12'} space-y-8`}>
          {/* Guided Examination Example (Always starts with steps hidden) */}
          {guidedExample && (
            <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-6">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[var(--primary)]">
                    Exam-style question
                  </span>
                  <h2 className="text-lg font-black text-[var(--text)]">
                    Example question and answer
                  </h2>
                </div>
                {renderAudioButton('guided-example', exampleSpeechScript)}
              </div>

              <div className="p-5 rounded-2xl bg-amber-500/10 border-l-4 border-amber-500 text-xs sm:text-sm">
                <strong className="block font-bold text-amber-700 dark:text-amber-400 mb-1">Problem Statement:</strong>
                <span className="text-[var(--text)] font-medium">
                  <RichMathText text={guidedExample.problemStatement} />
                </span>
              </div>

              {guidedExample.steps && (
                <div className="space-y-3">
                  {guidedExample.steps.map((step, idx) => {
                    const isVisible = idx <= revealedSteps;
                    if (!isVisible) return null;
                    const isCurrent = idx === revealedSteps;

                    return (
                      <div key={idx} className={`p-5 rounded-2xl border transition-all space-y-1.5 ${isCurrent ? 'bg-[var(--primary)]/10 border-[var(--primary)] shadow-sm' : 'bg-[var(--surface-hover)] border-[var(--border)]'}`}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black uppercase tracking-wider text-[var(--primary)]">
                            Step {idx + 1}: {step.title}
                          </span>
                          {renderAudioButton(`step-${idx}`, `Step ${idx + 1}. ${step.title}. ${step.explanation} ${step.math ?? ''}`, 'Listen')}
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--text)] font-medium leading-relaxed">
                          <RichMathText text={step.explanation} />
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
              )}

              {/* VCR Control Bar */}
              <div className="flex items-center justify-between pt-3 border-t border-[var(--border)] gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    title="Skip to Start"
                    onClick={() => { setRevealedSteps(0); setIsExamplePlaying(false); }}
                    className="p-2 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)] hover:border-[var(--primary)]"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    title="Previous Step"
                    onClick={() => { setRevealedSteps(prev => Math.max(0, prev - 1)); setIsExamplePlaying(false); }}
                    disabled={revealedSteps === 0}
                    className="p-2 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)] disabled:opacity-40 hover:border-[var(--primary)]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsExamplePlaying(p => !p)}
                    className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-md transition-all ${
                      isExamplePlaying
                        ? 'bg-amber-600 text-white'
                        : 'bg-[var(--primary)] text-white hover:opacity-95'
                    }`}
                  >
                    {isExamplePlaying ? (
                      <>
                        <Pause className="w-4 h-4 fill-white" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-white" />
                        <span>Play Animation</span>
                      </>
                    )}
                  </button>
                  <span className="text-xs font-bold text-[var(--muted)]">
                    Step {revealedSteps + 1} of {guidedExample.steps.length}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    title="Next Step"
                    onClick={() => { setRevealedSteps(prev => Math.min(guidedExample.steps.length - 1, prev + 1)); setIsExamplePlaying(false); }}
                    disabled={revealedSteps >= guidedExample.steps.length - 1}
                    className="p-2 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)] disabled:opacity-40 hover:border-[var(--primary)]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    title="Skip to End"
                    onClick={() => { setRevealedSteps(guidedExample.steps.length - 1); setIsExamplePlaying(false); }}
                    className="p-2 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)] hover:border-[var(--primary)]"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Try it (Quiz Section) */}
          {quizQuestions && quizQuestions.length > 0 && (
            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 gap-2">
                <div>
                  <h3 className="text-base font-black">Test Your Understanding</h3>
                  <span className="text-xs font-bold text-[var(--primary)]">{quizQuestions.length} Question{quizQuestions.length === 1 ? '' : 's'}</span>
                </div>
                {renderAudioButton('quiz-questions', quizSpeechScript)}
              </div>

              <div className="space-y-6">
                {quizQuestions.map((q, qIdx) => {
                  const selectedOpt = quizAnswers[qIdx];
                  const isCorrect = selectedOpt === q.correctIndex;
                  const formatVectorOptions = isVectorQuestion(q.question);

                  return (
                    <div key={qIdx} className="space-y-3">
                      <p className="font-bold text-xs sm:text-sm text-[var(--text)]">
                        Q{qIdx + 1}. <RichMathText text={q.question} /> {q.math && <MathText math={q.math} />}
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
                              name={`quiz-${lessonId}-${qIdx}`}
                              checked={selectedOpt === optIdx}
                              onChange={() => setQuizAnswers(prev => ({ ...prev, [qIdx]: optIdx }))}
                              className="accent-[var(--primary)]"
                            />
                            <span>
                              <RichMathText text={opt} formatBarePairs={formatVectorOptions} />
                            </span>
                          </label>
                        ))}
                      </div>

                      {quizSubmitted && (
                        <div className={`p-3 rounded-xl text-xs font-bold ${
                          isCorrect ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}>
                          {isCorrect ? '✅ Correct! ' : '❌ Incorrect. '}
                          <RichMathText text={q.explanation} />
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

      {/* 4. How to Solve It & Common Mistakes */}
      {(examApproach || commonMistakes) && (
        <div className="grid sm:grid-cols-2 gap-6">
          {examApproach && (
            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-black text-[var(--text)]">How to solve it</h3>
                {renderAudioButton('exam-approach', `How to solve it. ${examApproach.join('. ')}`)}
              </div>
              <ol className="space-y-2 text-xs font-medium text-[var(--text)]">
                {examApproach.map((item, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] flex items-center justify-center font-bold shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span><RichMathText text={item} /></span>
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
                    <div className="font-bold text-rose-700 dark:text-rose-300">❌ <RichMathText text={item.mistake} /></div>
                    <div className="text-[var(--text)] mt-0.5"><strong className="text-[var(--primary)]">Fix:</strong> <RichMathText text={item.correction} /></div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. Lesson Footer Navigation */}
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
