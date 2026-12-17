/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useProgress } from '../../context/ProgressContext';
import { navigationGroups } from '../../data/navigation';
import { 
  BarChart2, CheckCircle2, Award, AlertCircle, Bookmark, ArrowRight, ChevronDown, ChevronRight 
} from 'lucide-react';

interface ProgressDashboardProps {
  onNavigate: (path: string) => void;
  view?: 'overview' | 'mistakes' | 'saved';
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({ onNavigate, view = 'overview' }) => {
  const { 
    overallProgressPercentage, completedLessons, quizScores, 
    incorrectQuestions, bookmarkedQuestions, toggleBookmark, isLessonComplete, toggleLessonComplete 
  } = useProgress();

  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const learnItems = navigationGroups.find(group => group.id === 'learn')?.items ?? [];
  const trackedSections = learnItems.filter(item => item.subtopics && item.subtopics.length > 0);
  const combinedPractice = learnItems.find(item => item.id === 'combinations');
  const revisionItems = navigationGroups.find(group => group.id === 'revision-assessment')?.items ?? [];
  const approachGuide = revisionItems.find(item => item.id === 'intro-approach');

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-24 text-[var(--text)]">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-[var(--primary)] uppercase tracking-wider mb-1">
            <BarChart2 className="w-4 h-4" />
            <span>Your learning</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            {view === 'mistakes' ? 'My Mistakes' : view === 'saved' ? 'Saved Questions' : 'My Progress'}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium mt-1">
            {view === 'mistakes' 
              ? 'Review questions previously answered incorrectly and reinforce core concepts.' 
              : view === 'saved'
              ? 'Access bookmarked problems for targeted revision.'
              : 'Track completed lessons across the transformation topics.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onNavigate('/assessment')}
            className="px-5 py-2.5 rounded-xl font-bold text-xs bg-[var(--primary)] text-white shadow-md hover:opacity-90 transition-all flex items-center space-x-1.5"
          >
            <Award className="w-4 h-4" />
            <span>Start Mixed Practice</span>
          </button>
        </div>
      </div>

      {/* Main Section Based on View */}
      {view === 'overview' && (
        <div className="space-y-8">
          {/* Progress Cards */}
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
              <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider block mb-2">All topics</span>
              <div className="mb-3 flex items-baseline gap-2">
                <span className="text-4xl font-black text-[var(--primary)]">{overallProgressPercentage}%</span>
                <span className="text-xs font-semibold text-[var(--muted)]">Complete</span>
                <span aria-hidden="true" className="text-xl">🏆</span>
              </div>
              <div
                role="progressbar"
                aria-label="Overall lesson progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={overallProgressPercentage}
                className="relative h-4 w-full rounded-full border border-[var(--border)] bg-[var(--surface-hover)]"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] transition-all duration-500"
                  style={{ width: String(overallProgressPercentage) + '%' }}
                />
                <span aria-hidden="true" className="absolute -right-1 -top-1 text-lg leading-none">🏁</span>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
              <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider block mb-2">Lessons Completed</span>
              <div className="flex items-baseline space-x-2 mb-3">
                <span className="text-4xl font-black text-[var(--text)]">{completedLessons.length}</span>
                <span className="text-xs text-[var(--muted)] font-semibold">of 30 Lessons</span>
              </div>
              <span className="text-xs text-emerald-600 font-bold block">
                {Math.max(0, 30 - completedLessons.length)} lessons remaining
              </span>
            </div>

            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
              <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider block mb-2">Best practice score</span>
              <div className="flex items-baseline space-x-2 mb-3">
                <span className="text-4xl font-black text-amber-500">
                  {quizScores['final_assessment'] !== undefined ? `${quizScores['final_assessment']}%` : '—'}
                </span>
                <span className="text-xs text-[var(--muted)] font-semibold">Practice set</span>
              </div>
              <span className="text-xs text-[var(--muted)] font-medium block">
                {quizScores['final_assessment'] !== undefined ? 'Best score saved' : 'No practice score yet'}
              </span>
            </div>
          </div>

          {/* Lesson checklist */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-lg font-black">Lesson checklist</h2>
            <p className="text-xs text-[var(--muted)]">Open a topic to check or uncheck lessons as you finish them.</p>
            <div className="divide-y divide-[var(--border)]">
              {trackedSections.map(section => {
                const lessons = section.subtopics ?? [];
                const completedCount = lessons.filter(lesson => isLessonComplete(lesson.id)).length;
                const isOpen = expandedSection === section.id;
                return (
                  <section key={section.id} className="py-2">
                    <button type="button" onClick={() => setExpandedSection(isOpen ? null : section.id)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-left hover:bg-[var(--surface-hover)]">
                      <span>
                        <span className="block text-sm font-bold">{section.title}</span>
                        <span className="text-xs text-[var(--muted)]">{completedCount} of {lessons.length} lessons checked</span>
                      </span>
                      {isOpen ? <ChevronDown className="h-4 w-4 text-[var(--muted)]" /> : <ChevronRight className="h-4 w-4 text-[var(--muted)]" />}
                    </button>
                    {isOpen && (
                      <div className="mt-1 divide-y divide-[var(--border)] rounded-xl bg-[var(--surface-hover)] px-3">
                        {lessons.map(lesson => (
                          <div key={lesson.id} className="flex items-center justify-between gap-3 py-3">
                            <button type="button" onClick={() => onNavigate(lesson.path)} className="text-left text-sm font-medium text-[var(--text)] hover:text-[var(--primary)]">
                              {lesson.title}
                            </button>
                            <label className="flex shrink-0 items-center gap-2 text-xs font-semibold text-[var(--muted)]">
                              <input type="checkbox" checked={isLessonComplete(lesson.id)} onChange={() => toggleLessonComplete(lesson.id)} aria-label={`Mark ${lesson.title} complete`} className="h-4 w-4 accent-[var(--primary)]" />
                              Done
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
            {approachGuide && (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface-hover)] px-3 py-3">
                <button type="button" onClick={() => onNavigate(approachGuide.path)} className="text-left hover:text-[var(--primary)]">
                  <span className="block text-sm font-bold">{approachGuide.title}</span>
                  <span className="text-xs text-[var(--muted)]">Complete description &amp; exam checklist</span>
                </button>
                <label className="flex shrink-0 items-center gap-2 text-xs font-semibold text-[var(--muted)]">
                  <input type="checkbox" checked={isLessonComplete(approachGuide.id)} onChange={() => toggleLessonComplete(approachGuide.id)} aria-label={`Mark ${approachGuide.title} complete`} className="h-4 w-4 accent-[var(--primary)]" />
                  Done
                </label>
              </div>
            )}
            {combinedPractice && (
              <button type="button" onClick={() => onNavigate(combinedPractice.path)} className="flex w-full items-center justify-between rounded-xl bg-[var(--surface-hover)] px-3 py-3 text-left hover:text-[var(--primary)]">
                <span><span className="block text-sm font-bold">{combinedPractice.title}</span><span className="text-xs text-[var(--muted)]">Practice activities</span></span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {view === 'mistakes' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <h2 className="text-lg font-black flex items-center space-x-2 text-rose-600">
              <AlertCircle className="w-5 h-5" />
              <span>Questions To Revisit ({incorrectQuestions.length})</span>
            </h2>
            {incorrectQuestions.length > 0 && (
              <button 
                onClick={() => onNavigate('/assessment')}
                className="text-xs font-bold text-[var(--primary)] hover:underline"
              >
                Retry Questions
              </button>
            )}
          </div>

          {incorrectQuestions.length > 0 ? (
            <div className="space-y-3">
              {incorrectQuestions.map((qId, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[var(--text)]">Question Ref #{qId}</span>
                    <p className="text-xs text-[var(--muted)]">Answered incorrectly during recent practice.</p>
                  </div>
                  <button 
                    onClick={() => onNavigate('/assessment')}
                    className="px-3 py-1.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:opacity-90"
                  >
                    Retry
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center text-sm text-[var(--muted)]">
              🎉 No mistakes logged! You have answered all questions correctly or haven't attempted the assessment yet.
            </div>
          )}
        </div>
      )}

      {view === 'saved' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <h2 className="text-lg font-black flex items-center space-x-2 text-amber-500">
              <Bookmark className="w-5 h-5 fill-amber-500" />
              <span>Bookmarked Questions ({bookmarkedQuestions.length})</span>
            </h2>
          </div>

          {bookmarkedQuestions.length > 0 ? (
            <div className="space-y-3">
              {bookmarkedQuestions.map((qId, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[var(--text)]">Saved Question #{qId}</span>
                    <p className="text-xs text-[var(--muted)]">Saved for later practice.</p>
                  </div>
                  <button 
                    onClick={() => toggleBookmark(qId)}
                    className="px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-bold hover:bg-[var(--surface-hover)]"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center text-sm text-[var(--muted)]">
              📌 No saved questions yet. Click the bookmark icon on any assessment question to save it here for fast review.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
