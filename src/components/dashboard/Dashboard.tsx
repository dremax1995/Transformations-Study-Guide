/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useProgress } from '../../context/ProgressContext';
import { useCelebration } from '../common/CelebrationContext';
import { MathText } from '../math/MathText';
import { useSpeechNarration } from '../../utils/speech';
import { 
  Move, FlipHorizontal, RotateCw, Maximize, Layers, Cpu, Award, 
  ArrowRight, BookOpen, CheckCircle2, Zap, BarChart2, Sparkles, Check,
  Compass, Eye, FileText, Volume2, Square
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (path: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { overallProgressPercentage, completedLessons, isLessonComplete, quizScores } = useProgress();
  const { celebrate } = useCelebration();
  const { activeClipId, isSupported, toggleSpeech } = useSpeechNarration('dashboard');

  // Daily challenge state
  const [dailyAnswer, setDailyAnswer] = useState<string | null>(null);
  const [dailySubmitted, setDailySubmitted] = useState(false);

  // Four transformation topics definitions
  const topicCards = [
    {
      id: 'translations',
      title: 'Translations',
      path: '/translations/understanding',
      icon: Move,
      color: '#2563EB',
      description: 'Slide shapes across the grid using a column vector.',
      lessonCount: 5,
      subtopicIds: ['trans-understand', 'trans-vectors', 'trans-points', 'trans-properties', 'trans-practice'],
    },
    {
      id: 'reflections',
      title: 'Reflections',
      path: '/reflections/understanding',
      icon: FlipHorizontal,
      color: '#047857',
      description: 'Flip shapes across horizontal, vertical or diagonal mirror lines.',
      lessonCount: 6,
      subtopicIds: ['ref-understand', 'ref-axes', 'ref-diagonal', 'ref-images', 'ref-properties', 'ref-practice'],
    },
    {
      id: 'rotations',
      title: 'Rotations',
      path: '/rotations/understanding',
      icon: RotateCw,
      color: '#6D28D9',
      description: 'Turn shapes around a centre point by a chosen angle.',
      lessonCount: 6,
      subtopicIds: ['rot-understand', 'rot-origin', 'rot-centres', 'rot-identify', 'rot-properties', 'rot-practice'],
    },
    {
      id: 'enlargements',
      title: 'Enlargements',
      path: '/enlargements/understanding',
      icon: Maximize,
      color: '#B45309',
      description: 'Make shapes larger or smaller from a centre point.',
      lessonCount: 7,
      subtopicIds: ['enl-understand', 'enl-greater', 'enl-fractional', 'enl-negative', 'enl-centre', 'enl-properties', 'enl-practice'],
    },
  ];

  // Determine the next recommended lesson for Continue Learning
  const getContinueLesson = () => {
    for (const card of topicCards) {
      for (const id of card.subtopicIds) {
        if (!isLessonComplete(id)) {
          return {
            topicTitle: card.title,
            lessonTitle: id.split('-')[1]?.toUpperCase() || 'Next Lesson',
            path: card.path,
          };
        }
      }
    }
    return {
      topicTitle: 'CSEC Transformations',
      lessonTitle: 'Final Exam Preparation',
      path: '/assessment',
    };
  };

  const continueInfo = getContinueLesson();
  const quizCount = Object.keys(quizScores).length;

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto">
      {/* 1. Welcome Section */}
      <div className="p-6 sm:p-10 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-bold bg-[var(--primary)]/10 text-[var(--primary)]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CSEC Mathematics</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Welcome to <span className="bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] bg-clip-text text-transparent">Transformations Studio</span>
          </h1>
          <p className="text-sm sm:text-base text-[var(--muted)] font-medium leading-relaxed">
            Learn how shapes move, flip, turn and change size. Explore each move on an interactive coordinate grid.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('/intro/what')}
              className="px-6 py-3 rounded-2xl font-bold text-xs bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white shadow-md flex items-center space-x-2 transition-all hover:opacity-95 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Start Learning</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('/lab')}
              className="px-6 py-3 rounded-2xl font-bold text-xs bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] hover:bg-[var(--border)] transition-all flex items-center space-x-2 cursor-pointer"
            >
              <Cpu className="w-4 h-4 text-[var(--primary)]" />
              <span>Interactive Laboratory</span>
            </button>
          </div>
        </div>

        {/* Mathematical Illustration: 4 Transformations on Coordinate Grid */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-sm p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] shadow-xs">
            <div className="text-[10px] font-black uppercase tracking-wider text-[var(--muted)] mb-2 text-center">
              The Four CSEC Transformations
            </div>
            <svg viewBox="0 0 320 240" className="w-full h-auto rounded-xl bg-[var(--surface)]">
              {/* Grid Lines */}
              <defs>
                <pattern id="dashGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-[var(--border)]" />
                </pattern>
              </defs>
              <rect width="320" height="240" fill="url(#dashGrid)" />
              
              {/* Central Axes */}
              <line x1="160" y1="10" x2="160" y2="230" stroke="currentColor" strokeWidth="1.5" className="text-[var(--muted)]" />
              <line x1="10" y1="120" x2="310" y2="120" stroke="currentColor" strokeWidth="1.5" className="text-[var(--muted)]" />

              {/* Quadrant 1: Translation */}
              <g transform="translate(160, 0)">
                <text x="10" y="20" fill="currentColor" className="text-[9px] font-bold fill-[var(--primary)]">1. Translation</text>
                <polygon points="30,80 60,80 40,50" fill="#2563EB" fillOpacity="0.4" stroke="#2563EB" strokeWidth="1.5" />
                <polygon points="80,50 110,50 90,20" fill="#0EA5E9" fillOpacity="0.7" stroke="#0EA5E9" strokeWidth="1.5" />
                <line x1="45" y1="65" x2="95" y2="35" stroke="#14B8A6" strokeWidth="1.5" strokeDasharray="3,3" />
                <polygon points="95,35 88,38 90,45" fill="#14B8A6" />
              </g>

              {/* Quadrant 2: Reflection */}
              <g transform="translate(0, 0)">
                <text x="15" y="20" fill="currentColor" className="text-[9px] font-bold fill-emerald-600 dark:fill-emerald-400">2. Reflection</text>
                <line x1="80" y1="30" x2="80" y2="110" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4,3" />
                <polygon points="35,50 65,50 45,85" fill="#047857" fillOpacity="0.4" stroke="#047857" strokeWidth="1.5" />
                <polygon points="125,50 95,50 115,85" fill="#10B981" fillOpacity="0.7" stroke="#10B981" strokeWidth="1.5" />
              </g>

              {/* Quadrant 3: Rotation */}
              <g transform="translate(0, 120)">
                <text x="15" y="20" fill="currentColor" className="text-[9px] font-bold fill-purple-600 dark:fill-purple-400">3. Rotation</text>
                <circle cx="80" cy="70" r="3" fill="#6D28D9" />
                <polygon points="40,50 70,50 50,25" fill="#6D28D9" fillOpacity="0.4" stroke="#6D28D9" strokeWidth="1.5" />
                <polygon points="100,60 100,90 125,70" fill="#9333EA" fillOpacity="0.7" stroke="#9333EA" strokeWidth="1.5" />
                <path d="M 55 35 A 40 40 0 0 1 110 75" fill="none" stroke="#C026D3" strokeWidth="1.5" strokeDasharray="3,3" />
              </g>

              {/* Quadrant 4: Enlargement */}
              <g transform="translate(160, 120)">
                <text x="10" y="20" fill="currentColor" className="text-[9px] font-bold fill-amber-600 dark:fill-amber-400">4. Enlargement</text>
                <circle cx="20" cy="100" r="3" fill="#B45309" />
                <polygon points="40,80 60,80 40,60" fill="#B45309" fillOpacity="0.4" stroke="#B45309" strokeWidth="1.5" />
                <polygon points="80,60 120,60 80,20" fill="#F59E0B" fillOpacity="0.7" stroke="#F59E0B" strokeWidth="1.5" />
                <line x1="20" y1="100" x2="80" y2="20" stroke="#CA8A04" strokeWidth="1" strokeDasharray="3,3" />
                <line x1="20" y1="100" x2="120" y2="60" stroke="#CA8A04" strokeWidth="1" strokeDasharray="3,3" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* 2. Continue Learning Card (Prominent) */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[var(--primary)]/10 via-[var(--surface)] to-[var(--surface)] border border-[var(--primary)]/30 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-[var(--primary)]">
            Pick up where you left off
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[var(--text)]">
            {continueInfo.topicTitle} · <span className="text-[var(--primary)] font-extrabold">{continueInfo.lessonTitle}</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium">
            Keep learning with step-by-step help.
          </p>
        </div>
        <div className="flex items-center space-x-4 shrink-0 w-full md:w-auto justify-between md:justify-end">
          <div className="text-right">
            <span className="text-xs text-[var(--muted)] block font-semibold">Total Progress</span>
            <span className="text-lg font-black text-[var(--primary)]">{overallProgressPercentage}%</span>
          </div>
          <button
            onClick={() => onNavigate(continueInfo.path)}
            className="px-6 py-3 rounded-2xl font-bold text-xs bg-[var(--primary)] text-white shadow-md hover:opacity-90 flex items-center space-x-2 transition-all"
          >
            <span>Continue Lesson</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3. Four Main Transformation Topic Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-[var(--text)]">Core Transformations</h2>
          <span className="text-xs font-semibold text-[var(--muted)]">4 main topics</span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {topicCards.map(t => {
            const Icon = t.icon;
            const completedInTopic = t.subtopicIds.filter(id => isLessonComplete(id)).length;
            const topicPercent = Math.round((completedInTopic / t.lessonCount) * 100);

            return (
              <div
                key={t.id}
                onClick={() => onNavigate(t.path)}
                className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm hover:shadow-md hover:border-[var(--primary)] cursor-pointer transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 bg-[var(--surface-hover)] border border-[var(--border)] group-hover:scale-105 transition-transform">
                    <Icon className="w-6 h-6 text-[var(--primary)]" />
                  </div>
                  <h3 className="font-black text-lg mb-1 group-hover:text-[var(--primary)] transition-colors">
                    {t.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] font-medium leading-relaxed mb-4">
                    {t.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[var(--border)] space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[var(--muted)]">{t.lessonCount} Lessons</span>
                    <span className="text-[var(--primary)] font-bold">{topicPercent}%</span>
                  </div>
                  <div className="w-full bg-[var(--surface-hover)] h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] h-full rounded-full transition-all duration-300" 
                      style={{ width: `${topicPercent}%` }} 
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Interactive Examination & Laboratory Tools */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-[var(--text)]">Practice and graph tools</h2>
          <span className="text-xs font-semibold text-[var(--muted)]">Exam Practice & Labs</span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div
            onClick={() => onNavigate('/identification')}
            className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm hover:border-[var(--primary)] cursor-pointer transition-all flex flex-col justify-between group"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[var(--text)]">Transformation Identification</h3>
            </div>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Use the grid to name the move and work out its details.
            </p>
          </div>

          <div
            onClick={() => onNavigate('/object-vs-image')}
            className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm hover:border-[var(--primary)] cursor-pointer transition-all flex flex-col justify-between group"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Eye className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[var(--text)]">Object vs. Image Challenge</h3>
            </div>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Match the object and image, find translation vectors, and use negative scale factors.
            </p>
          </div>

          <div
            onClick={() => onNavigate('/describe-builder')}
            className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm hover:border-[var(--primary)] cursor-pointer transition-all flex flex-col justify-between group"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[var(--text)]">Describe Fully Builder</h3>
            </div>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Build a full answer by naming the object, image and move details.
            </p>
          </div>

          <div
            onClick={() => onNavigate('/lab')}
            className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm hover:border-[var(--primary)] cursor-pointer transition-all flex flex-col justify-between group"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-[var(--secondary)]/10 text-[var(--secondary)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[var(--text)]">Interactive Laboratory</h3>
            </div>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Move shapes on the grid and try more than one move.
            </p>
          </div>
        </div>
      </div>

      {/* 5. Progress Overview & 6. Daily Challenge Spread */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Progress Overview */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-lg flex items-center space-x-2">
              <BarChart2 className="w-5 h-5 text-[var(--primary)]" />
              <span>Progress Overview</span>
            </h3>
            <span className="text-xs font-bold text-[var(--primary)]">Live Analytics</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-center">
              <span className="text-2xl font-black text-[var(--primary)]">{overallProgressPercentage}%</span>
              <span className="text-[11px] text-[var(--muted)] block font-semibold mt-1">Lessons Complete</span>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-center">
              <span className="text-2xl font-black text-[var(--text)]">{completedLessons.length}</span>
              <span className="text-[11px] text-[var(--muted)] block font-semibold mt-1">Lessons Completed</span>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-center">
              <span className="text-2xl font-black text-[var(--text)]">{quizCount}</span>
              <span className="text-[11px] text-[var(--muted)] block font-semibold mt-1">Quizzes Taken</span>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-center">
              <span className="text-2xl font-black text-emerald-600">
                {quizScores['final_assessment'] !== undefined ? `${quizScores['final_assessment']}%` : '—'}
              </span>
              <span className="text-[11px] text-[var(--muted)] block font-semibold mt-1">Best Practice Score</span>
            </div>
          </div>
        </div>

        {/* Daily Challenge Card */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[var(--surface)] to-[var(--surface-hover)] border border-[var(--border)] shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-amber-500">
              <Zap className="w-4 h-4 fill-amber-500" />
              <span>Daily Practice Challenge</span>
            </div>
            <button
              type="button"
              onClick={() =>
                toggleSpeech(
                  'daily-challenge',
                  "Daily Practice Challenge. What column vector translates point P(2, -3) to P'(5, 1)? Subtract the object coordinates from the image coordinates: 5 minus 2 equals 3 horizontally, and 1 minus negative 3 equals 4 vertically."
                )
              }
              disabled={!isSupported}
              aria-pressed={activeClipId === 'daily-challenge'}
              title={isSupported ? 'Listen to challenge' : 'Audio playback is unavailable in this browser'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--text)] hover:border-[var(--primary)] disabled:opacity-50"
            >
              {activeClipId === 'daily-challenge' ? (
                <>
                  <Square className="h-3 w-3 text-[var(--primary)] fill-[var(--primary)]" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                  <span>Listen</span>
                </>
              )}
            </button>
          </div>

          <h3 className="font-extrabold text-base">
            What column vector translates point <MathText math="P(2, -3)" /> to <MathText math="P'(5, 1)" />?
          </h3>

          {!dailySubmitted ? (
            <div className="space-y-2">
              {[
                { math: '\\begin{pmatrix} 3 \\\\ 4 \\end{pmatrix}', val: 'A', correct: true },
                { math: '\\begin{pmatrix} -3 \\\\ -4 \\end{pmatrix}', val: 'B', correct: false },
                { math: '\\begin{pmatrix} 7 \\\\ -2 \\end{pmatrix}', val: 'C', correct: false },
              ].map(opt => (
                <button
                  key={opt.val}
                  onClick={() => {
                    setDailyAnswer(opt.val);
                    if (opt.correct) celebrate();
                    setDailySubmitted(true);
                  }}
                  className="w-full text-left p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs font-semibold flex items-center justify-between transition-all"
                >
                  <span className="flex items-center gap-2">
                    <span>Column vector</span>
                    <MathText math={opt.math} />
                  </span>
                  <span className="text-[10px] font-mono text-[var(--muted)]">{opt.val}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className={`p-4 rounded-2xl text-xs font-bold space-y-2 ${dailyAnswer === 'A' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'}`}>
              <div>
                {dailyAnswer === 'A'
                  ? '✅ Excellent! 5 − 2 = 3 horizontally, and 1 − (−3) = 4 vertically. The column vector is '
                  : '❌ Incorrect. Subtract object coordinates from image coordinates: 5 − 2 = 3, and 1 − (−3) = 4, giving '}
                <MathText math="\begin{pmatrix} 3 \\ 4 \end{pmatrix}" />.
              </div>
              <button
                type="button"
                onClick={() => { setDailySubmitted(false); setDailyAnswer(null); }}
                className="text-[11px] underline font-semibold opacity-80 hover:opacity-100"
              >
                Try again
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 7. Recently Visited Lessons & Quick Resume */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Compass className="w-5 h-5 text-[var(--primary)]" />
            <h3 className="font-black text-base text-[var(--text)]">Recommended Next Study Modules</h3>
          </div>
          <span className="text-xs text-[var(--muted)] font-semibold">Your learning path</span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { id: 'trans-understand', title: 'Understanding Translations', topic: 'Translations', path: '/translations/understanding' },
            { id: 'ref-axes', title: 'Mirror Lines x = a & y = b', topic: 'Reflections', path: '/reflections/axes' },
            { id: 'rot-origin', title: 'Rotations About Origin', topic: 'Rotations', path: '/rotations/origin' },
            { id: 'enl-greater', title: 'Scale Factors Greater Than 1', topic: 'Enlargements', path: '/enlargements/greater' },
          ].map(m => {
            const isDone = isLessonComplete(m.id);
            return (
              <div
                key={m.id}
                onClick={() => onNavigate(m.path)}
                className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-black uppercase text-[var(--primary)]">{m.topic}</span>
                    {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                  </div>
                  <h4 className="text-xs font-bold text-[var(--text)] group-hover:text-[var(--primary)] transition-colors line-clamp-1">
                    {m.title}
                  </h4>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[var(--muted)] pt-3 border-t border-[var(--border)] mt-3">
                  <span>{isDone ? 'Review Lesson' : 'Start Lesson'}</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform text-[var(--primary)]" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
