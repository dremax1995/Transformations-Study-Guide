/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  PlayCircle,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { useCelebration } from '../common/CelebrationContext';
import { MathText } from '../math/MathText';
import { RichMathText } from '../math/RichMathText';
import {
  AnimatedExampleConfig,
  AnimatedLessonStage,
} from '../math/AnimatedLessonStage';
import { InteractivePointPlotLab } from '../math/InteractivePointPlotLab';
import { InteractiveBisectorLab } from '../math/InteractiveBisectorLab';
import { useMathSpeechPlayer } from '../../services/mathSpeechService';
import { MathSpeechControls } from '../common/MathSpeechControls';

export interface DefinitionCard {
  term: string;
  definition: string;
  example?: string;
  math?: string;
}

export interface RuleTableSpec {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ScaffoldedQuizQuestion {
  question: string;
  math?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  formatVectorOptions?: boolean;
}

export interface ScaffoldedLessonConfig {
  lessonId: string;
  sectionLabel: string;
  title: string;
  subtitle: string;
  objectives: string[];
  introNote: string;
  definitions: DefinitionCard[];
  keyFormula?: { label: string; latex: string };
  ruleTable?: RuleTableSpec;
  properties?: string[];
  examples: AnimatedExampleConfig[];
  interactiveLab?: 'plot-point' | 'bisector';
  examTips: string[];
  commonMistakes: { mistake: string; correction: string }[];
  quiz: ScaffoldedQuizQuestion[];
  videoLinks?: { title: string; channel: string; url: string; duration?: string }[];
  prevPath?: string;
  nextPath?: string;
}

interface ScaffoldedLessonPageProps {
  lesson: ScaffoldedLessonConfig;
  onNavigate: (path: string) => void;
}

export const ScaffoldedLessonPage: React.FC<ScaffoldedLessonPageProps> = ({
  lesson,
  onNavigate,
}) => {
  const { isLessonComplete, markLessonComplete, saveQuizScore } = useProgress();
  const { celebrate } = useCelebration();
  const speechPlayer = useMathSpeechPlayer(lesson.lessonId);

  const [activeExampleIdx, setActiveExampleIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setActiveExampleIdx(0);
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  }, [lesson.lessonId]);

  const completed = isLessonComplete(lesson.lessonId);
  const activeExample = lesson.examples[activeExampleIdx] ?? lesson.examples[0];

  const handleCheckQuiz = () => {
    let correct = 0;
    lesson.quiz.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct++;
    });
    const pct = Math.round((correct / lesson.quiz.length) * 100);
    setScore(pct);
    setSubmitted(true);
    saveQuizScore(lesson.lessonId, pct);
    if (correct > 0) celebrate();
    if (pct >= 70) markLessonComplete(lesson.lessonId);
  };

  const renderListenButton = (clipId: string, script: string, label = 'Listen') => (
    <MathSpeechControls
      clipId={clipId}
      text={script}
      label={label}
      compact
    />
  );

  const overviewScript = `${lesson.title}. ${lesson.introNote}. ${lesson.definitions
    .map(d => `${d.term}: ${d.definition}`)
    .join('. ')}`;

  return (
    <div className="space-y-8 pb-20 max-w-7xl mx-auto">
      {/* Header Banner */}
      <header className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--primary)]/10 text-[var(--primary)]">
              {lesson.sectionLabel}
            </span>
            {completed && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Completed
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] bg-clip-text text-transparent">
            <RichMathText text={lesson.title} />
          </h1>
          <p className="text-sm sm:text-base text-[var(--muted)] font-medium leading-relaxed">
            <RichMathText text={lesson.subtitle} />
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {renderListenButton(`${lesson.lessonId}-notes`, overviewScript, 'Read Notes')}
          <button
            type="button"
            onClick={() => markLessonComplete(lesson.lessonId)}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-sm flex items-center gap-2 ${
              completed
                ? 'bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white'
                : 'bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{completed ? 'Completed' : 'Mark Completed'}</span>
          </button>
        </div>
      </header>

      {/* Step 1: Learning Objectives */}
      <section className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-500 shrink-0" />
          <h2 className="text-base sm:text-lg font-black text-[var(--text)]">
            What You Will Learn
          </h2>
        </div>
        <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {lesson.objectives.map((obj, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-xs sm:text-sm font-medium text-[var(--text)]"
            >
              <span className="w-6 h-6 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span><RichMathText text={obj} /></span>
            </li>
          ))}
        </ol>
      </section>

      {/* Step 2: Study Notes & Definitions */}
      <section
        className={`p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border shadow-xs space-y-6 transition-colors ${
          speechPlayer.activeClipId === `${lesson.lessonId}-notes`
            ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/20'
            : 'border-[var(--border)]'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg sm:text-xl font-black text-[var(--text)] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[var(--primary)] shrink-0" />
            <span>Key Ideas &amp; Definitions</span>
          </h2>
        </div>

        <MathSpeechControls
          clipId={`${lesson.lessonId}-notes`}
          text={overviewScript}
          label="Read Notes Aloud"
        />

        <p className="text-sm sm:text-base text-[var(--text)] leading-relaxed font-medium max-w-4xl">
          <RichMathText text={lesson.introNote} />
        </p>

        <div className="grid md:grid-cols-2 gap-4">
          {lesson.definitions.map((def, idx) => {
            const defClipId = `${lesson.lessonId}-def-${idx}`;
            const isActiveDef = speechPlayer.activeClipId === defClipId;
            return (
            <article
              key={idx}
              className={`p-5 rounded-2xl border space-y-2 transition-colors overflow-hidden ${
                isActiveDef
                  ? 'border-[var(--primary)] bg-[var(--primary)]/8 ring-1 ring-[var(--primary)]/30'
                  : 'border-[var(--border)] bg-[var(--surface-hover)]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm sm:text-base font-black text-[var(--primary)]">
                  <RichMathText text={def.term} />
                </h3>
                {renderListenButton(
                  defClipId,
                  `${def.term}. ${def.definition}${def.example ? `. For example, ${def.example}` : ''}`,
                  'Hear'
                )}
              </div>
              <p className="text-xs sm:text-sm text-[var(--text)] leading-relaxed font-medium">
                <RichMathText text={def.definition} />
              </p>
              {def.math && (
                <div className="pt-1 text-sm font-bold text-[var(--primary)] overflow-x-auto scrollbar-hidden">
                  <MathText math={def.math} />
                </div>
              )}
              {def.example && (
                <p className="text-xs text-[var(--muted)] font-semibold pt-1 border-t border-[var(--border)]">
                  Example: <RichMathText text={def.example} />
                </p>
              )}
            </article>
            );
          })}
        </div>

        {lesson.keyFormula && (
          <div className="p-5 rounded-2xl bg-[var(--primary)]/8 border border-[var(--primary)]/30 text-center space-y-2">
            <p className="text-xs font-black uppercase tracking-wider text-[var(--primary)]">
              {lesson.keyFormula.label}
            </p>
            <div className="overflow-x-auto scrollbar-hidden">
              <MathText math={lesson.keyFormula.latex} display />
            </div>
          </div>
        )}

        {lesson.properties && lesson.properties.length > 0 && (
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-black text-[var(--text)] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>What Stays the Same &amp; Key Rules</span>
            </h3>
            <ul className="grid sm:grid-cols-2 gap-2.5">
              {lesson.properties.map((prop, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--surface-hover)] text-xs sm:text-sm font-medium text-[var(--text)]"
                >
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><RichMathText text={prop} /></span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {lesson.ruleTable && (
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-black text-[var(--text)]"><RichMathText text={lesson.ruleTable.title} /></h3>
            <div className="overflow-x-auto scrollbar-hidden rounded-2xl border border-[var(--border)]">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[var(--surface-hover)] border-b border-[var(--border)]">
                  <tr>
                    {lesson.ruleTable.headers.map((h, i) => (
                      <th key={i} className="px-4 py-3 font-black text-[var(--text)] whitespace-nowrap">
                        <RichMathText text={h} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {lesson.ruleTable.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="bg-[var(--surface)] hover:bg-[var(--surface-hover)]/60">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-4 py-3 font-medium text-[var(--text)] whitespace-nowrap">
                          <RichMathText text={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Step 3: Animated Step-by-Step Guided Examples */}
      {lesson.examples.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[var(--primary)]">
                Interactive Walkthroughs
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[var(--text)]">
                Watch, Listen &amp; Follow Step by Step
              </h2>
            </div>
            {lesson.examples.length > 1 && (
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Lesson examples">
                {lesson.examples.map((ex, idx) => (
                  <button
                    key={ex.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeExampleIdx}
                    onClick={() => setActiveExampleIdx(idx)}
                    className={`px-4 py-2 rounded-xl text-xs font-black border transition-all ${
                      idx === activeExampleIdx
                        ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-xs'
                        : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:border-[var(--primary)]'
                    }`}
                  >
                    {ex.tabLabel}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeExample && <AnimatedLessonStage config={activeExample} />}
        </section>
      )}

      {/* Optional Hands-On Lab */}
      {lesson.interactiveLab === 'plot-point' && <InteractivePointPlotLab />}
      {lesson.interactiveLab === 'bisector' && <InteractiveBisectorLab />}

      {/* Step 4: Exam Tips & Common Mistakes */}
      <section className="grid md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-black text-[var(--text)]">CSEC Exam Tips</h2>
            {renderListenButton(`${lesson.lessonId}-tips`, `CSEC Exam Tips. ${lesson.examTips.join('. ')}`, 'Listen')}
          </div>
          <ol className="space-y-2.5 text-xs sm:text-sm font-medium text-[var(--text)]">
            {lesson.examTips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span><RichMathText text={tip} /></span>
              </li>
            ))}
          </ol>
        </div>

        <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-3">
          <h2 className="text-base font-black text-rose-600 dark:text-rose-400 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            <span>Common Mistakes to Avoid</span>
          </h2>
          <div className="space-y-2.5">
            {lesson.commonMistakes.map((m, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-rose-500/10 border-l-4 border-rose-500 text-xs sm:text-sm space-y-1"
              >
                <p className="font-bold text-rose-700 dark:text-rose-300">
                  Mistake: <RichMathText text={m.mistake} />
                </p>
                <p className="text-[var(--text)] font-medium">
                  <strong className="text-[var(--primary)]">Fix:</strong>{' '}
                  <RichMathText text={m.correction} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Step 5: Quick Knowledge Check */}
      {lesson.quiz.length > 0 && (
        <section className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 gap-2">
            <div>
              <h2 className="text-lg font-black text-[var(--text)]">Check Your Understanding</h2>
              <p className="text-xs text-[var(--muted)] font-semibold">
                {lesson.quiz.length} quick question{lesson.quiz.length === 1 ? '' : 's'} on what you just learned
              </p>
            </div>
            {renderListenButton(
              `${lesson.lessonId}-quiz`,
              lesson.quiz.map((q, i) => `Question ${i + 1}. ${q.question}${q.math ? ` ${q.math}` : ''}`).join('. '),
              'Listen'
            )}
          </div>

          <div className="space-y-6">
            {lesson.quiz.map((q, qIdx) => {
              const selected = answers[qIdx];
              const isCorrect = selected === q.correctIndex;
              return (
                <div key={qIdx} className="space-y-3">
                  <p className="font-bold text-sm text-[var(--text)]">
                    Q{qIdx + 1}. <RichMathText text={q.question} />{' '}
                    {q.math && <MathText math={q.math} />}
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => (
                      <label
                        key={optIdx}
                        className={`flex items-center gap-2.5 p-3.5 rounded-xl border text-xs sm:text-sm cursor-pointer transition-all ${
                          selected === optIdx
                            ? 'border-[var(--primary)] bg-[var(--primary)]/10 font-bold text-[var(--primary)]'
                            : 'border-[var(--border)] hover:bg-[var(--surface-hover)] text-[var(--text)]'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`sc-quiz-${lesson.lessonId}-${qIdx}`}
                          checked={selected === optIdx}
                          onChange={() => setAnswers(prev => ({ ...prev, [qIdx]: optIdx }))}
                          className="accent-[var(--primary)]"
                        />
                        <span>
                          <RichMathText text={opt} formatBarePairs={q.formatVectorOptions} />
                        </span>
                      </label>
                    ))}
                  </div>
                  {submitted && (
                    <div
                      className={`p-3.5 rounded-xl text-xs sm:text-sm font-semibold ${
                        isCorrect
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {isCorrect ? 'Correct! ' : 'Not quite. '}
                      <RichMathText text={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
              {!submitted ? (
                <button
                  type="button"
                  onClick={handleCheckQuiz}
                  className="px-8 py-3 rounded-xl font-bold text-xs sm:text-sm bg-[var(--primary)] text-white shadow-sm hover:opacity-95 transition-opacity"
                >
                  Check Answers
                </button>
              ) : (
                <>
                  <span className="font-bold text-sm text-[var(--text)]">
                    Score:{' '}
                    <span className={score >= 70 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                      {score}%
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setAnswers({});
                    }}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]"
                  >
                    Try Again
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Curated YouTube Study Videos (teaching lessons only) */}
      {lesson.videoLinks && lesson.videoLinks.length > 0 && (
        <section className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <PlayCircle className="w-5 h-5 text-rose-500 shrink-0" />
            <div>
              <h2 className="text-base sm:text-lg font-black text-[var(--text)]">Watch Video Explanations</h2>
              <p className="text-xs text-[var(--muted)] font-medium">Optional YouTube clips to reinforce this lesson (requires internet connection).</p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {lesson.videoLinks.map(vid => (
              <a
                key={vid.url}
                href={vid.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] hover:border-rose-500/60 transition-all flex items-center justify-between gap-3 group"
              >
                <div className="min-w-0">
                  <span className="block text-xs sm:text-sm font-black text-[var(--text)] group-hover:text-rose-600 dark:group-hover:text-rose-400 truncate">
                    {vid.title}
                  </span>
                  <span className="block text-[11px] text-[var(--muted)] font-semibold mt-0.5">
                    {vid.channel}{vid.duration ? ` • ${vid.duration}` : ''}
                  </span>
                </div>
                <ExternalLink className="w-4 h-4 text-[var(--muted)] group-hover:text-rose-500 shrink-0" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Footer Navigation */}
      <footer className="p-5 sm:p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex items-center justify-between gap-3">
        {lesson.prevPath ? (
          <button
            type="button"
            onClick={() => onNavigate(lesson.prevPath!)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--surface-hover)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text)] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous Lesson</span>
          </button>
        ) : (
          <div />
        )}
        {lesson.nextPath && (
          <button
            type="button"
            onClick={() => onNavigate(lesson.nextPath!)}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white shadow-sm hover:opacity-95 transition-opacity"
          >
            <span>Next Lesson</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </footer>
    </div>
  );
};
