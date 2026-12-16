/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useProgress } from '../../context/ProgressContext';
import { 
  BarChart2, CheckCircle2, Award, AlertCircle, Bookmark, ArrowRight, RotateCcw, Sparkles 
} from 'lucide-react';

interface ProgressDashboardProps {
  onNavigate: (path: string) => void;
  view?: 'overview' | 'mistakes' | 'saved';
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({ onNavigate, view = 'overview' }) => {
  const { 
    overallProgressPercentage, completedLessons, quizScores, 
    incorrectQuestions, bookmarkedQuestions, toggleBookmark 
  } = useProgress();

  const syllabusSections = [
    { title: 'Introduction', count: 6, path: '/intro/what' },
    { title: 'Translations', count: 5, path: '/translations/understanding' },
    { title: 'Reflections', count: 6, path: '/reflections/understanding' },
    { title: 'Rotations', count: 6, path: '/rotations/understanding' },
    { title: 'Enlargements', count: 7, path: '/enlargements/understanding' },
    { title: 'Combined Transformations', count: 2, path: '/combinations' },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-24 text-[var(--text)]">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-[var(--primary)] uppercase tracking-wider mb-1">
            <BarChart2 className="w-4 h-4" />
            <span>Student Analytics & Records</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            {view === 'mistakes' ? 'My Mistakes' : view === 'saved' ? 'Saved Questions' : 'My Progress'}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium mt-1">
            {view === 'mistakes' 
              ? 'Review questions previously answered incorrectly and reinforce core concepts.' 
              : view === 'saved'
              ? 'Access bookmarked problems for targeted revision.'
              : 'Track completion across all modules of the CSEC Mathematics transformations syllabus.'}
          </p>
        </div>

        <div className="flex items-center space-x-2">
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
              <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider block mb-2">Overall Syllabus</span>
              <div className="flex items-baseline space-x-2 mb-3">
                <span className="text-4xl font-black text-[var(--primary)]">{overallProgressPercentage}%</span>
                <span className="text-xs text-[var(--muted)] font-semibold">Complete</span>
              </div>
              <div className="w-full bg-[var(--surface-hover)] h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] h-full rounded-full transition-all duration-500" 
                  style={{ width: `${overallProgressPercentage}%` }} 
                />
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
              <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider block mb-2">Lessons Completed</span>
              <div className="flex items-baseline space-x-2 mb-3">
                <span className="text-4xl font-black text-[var(--text)]">{completedLessons.length}</span>
                <span className="text-xs text-[var(--muted)] font-semibold">of 32 Lessons & Activities</span>
              </div>
              <span className="text-xs text-emerald-600 font-bold block">
                {32 - completedLessons.length} remaining to finish curriculum
              </span>
            </div>

            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
              <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider block mb-2">Best Practice Score</span>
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

          {/* Module Breakdown List */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-lg font-black">Module Breakdown</h2>
            <div className="divide-y divide-[var(--border)]">
              {syllabusSections.map((sec, idx) => (
                <div 
                  key={idx}
                  onClick={() => onNavigate(sec.path)}
                  className="py-4 flex items-center justify-between hover:bg-[var(--surface-hover)] px-3 rounded-2xl cursor-pointer transition-colors"
                >
                  <div className="space-y-0.5">
                    <span className="font-bold text-sm block">{sec.title}</span>
                    <span className="text-xs text-[var(--muted)]">{sec.count} Lessons & Activities</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button className="text-xs font-bold text-[var(--primary)] flex items-center space-x-1">
                      <span>Study</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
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
                    <p className="text-xs text-[var(--muted)]">Saved for high-yield examination review.</p>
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
