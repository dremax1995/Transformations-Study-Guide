/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, CheckCircle2, XCircle, ArrowRight, RefreshCw, 
  HelpCircle, Eye, EyeOff, Bookmark, BookmarkCheck, Award, 
  Compass, Move, FlipHorizontal, RotateCw, Maximize 
} from 'lucide-react';
import { InteractiveCoordinateGrid } from '../math/InteractiveCoordinateGrid';
import { MathText } from '../math/MathText';
import { useProgress } from '../../context/ProgressContext';
import { useCelebration } from '../common/CelebrationContext';
import { Point } from '../../engine/mathEngine';

interface IdentificationProblem {
  id: string;
  title: string;
  objectLabel: string;
  imageLabel: string;
  objectVertexLabels: string[];
  imageVertexLabels: string[];
  objectPolygon: Point[];
  imagePolygon: Point[];
  type: 'Translation' | 'Reflection' | 'Rotation' | 'Enlargement';
  vector?: [number, number];
  mirrorLine?: { type: 'axis' | 'vertical' | 'horizontal' | 'diagonal'; value?: number; name?: string };
  centrePoint?: Point;
  scaleFactor?: number;
  rotationAngle?: string;
  descriptionAnswer: string;
  optionsType: string[];
  optionsDetails: { label: string; math?: string; isCorrect: boolean }[];
  hint: string;
  csecRubric: string;
}

const PROBLEMS: IdentificationProblem[] = [
  {
    id: 'ident-1',
    title: 'Problem 1: Slide a Triangle',
    objectLabel: 'Object ABC',
    imageLabel: 'Image PQR',
    objectVertexLabels: ['A', 'B', 'C'],
    imageVertexLabels: ['P', 'Q', 'R'],
    objectPolygon: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 1, y: 4 }],
    imagePolygon: [{ x: -3, y: 3 }, { x: 0, y: 3 }, { x: -3, y: 6 }],
    type: 'Translation',
    vector: [-4, 2],
    descriptionAnswer: 'Translation by vector \\begin{pmatrix} -4 \\\\ 2 \\end{pmatrix}',
    optionsType: ['Translation', 'Reflection', 'Rotation', 'Enlargement'],
    optionsDetails: [
      { label: 'Translation by vector', math: '\\begin{pmatrix} -4 \\\\ 2 \\end{pmatrix}', isCorrect: true },
      { label: 'Translation by vector', math: '\\begin{pmatrix} 4 \\\\ -2 \\end{pmatrix}', isCorrect: false },
      { label: 'Reflection in the line x = -1', isCorrect: false },
      { label: 'Rotation of 90° anticlockwise about (0,0)', isCorrect: false },
    ],
    hint: 'Look at corresponding vertices: (1, 1) to (-3, 3). Calculate change in x and change in y.',
    csecRubric: 'Checklist: name the translation and give the correct vector in column notation.',
  },
  {
    id: 'ident-2',
    title: 'Problem 2: Flip Across the y-axis',
    objectLabel: 'Object KLM',
    imageLabel: 'Image XYZ',
    objectVertexLabels: ['K', 'L', 'M'],
    imageVertexLabels: ['X', 'Y', 'Z'],
    objectPolygon: [{ x: 2, y: 1 }, { x: 5, y: 1 }, { x: 3, y: 4 }],
    imagePolygon: [{ x: -2, y: 1 }, { x: -5, y: 1 }, { x: -3, y: 4 }],
    type: 'Reflection',
    mirrorLine: { type: 'axis', name: 'y-axis (line x = 0)' },
    descriptionAnswer: 'Reflection in the y-axis (or line x = 0)',
    optionsType: ['Translation', 'Reflection', 'Rotation', 'Enlargement'],
    optionsDetails: [
      { label: 'Reflection in the line x = 0 (y-axis)', isCorrect: true },
      { label: 'Reflection in the line y = 0 (x-axis)', isCorrect: false },
      { label: 'Translation by vector', math: '\\begin{pmatrix} -4 \\\\ 0 \\end{pmatrix}', isCorrect: false },
      { label: 'Rotation of 180° about (0, 0)', isCorrect: false },
    ],
    hint: 'The shape has flipped. Its y-coordinates stay the same, while its x-coordinates change sign.',
    csecRubric: 'Checklist: name the reflection and identify its mirror line.',
  },
  {
    id: 'ident-3',
    title: 'Problem 3: Turn 90° About the Origin',
    objectLabel: 'Object DEF',
    imageLabel: 'Image RST',
    objectVertexLabels: ['D', 'E', 'F'],
    imageVertexLabels: ['R', 'S', 'T'],
    objectPolygon: [{ x: 1, y: 2 }, { x: 4, y: 2 }, { x: 1, y: 4 }],
    imagePolygon: [{ x: -2, y: 1 }, { x: -2, y: 4 }, { x: -4, y: 1 }],
    type: 'Rotation',
    centrePoint: { x: 0, y: 0 },
    rotationAngle: '90° anticlockwise',
    descriptionAnswer: 'Rotation of 90° anticlockwise about the origin (0, 0)',
    optionsType: ['Translation', 'Reflection', 'Rotation', 'Enlargement'],
    optionsDetails: [
      { label: 'Rotation 90° anticlockwise about (0,0)', isCorrect: true },
      { label: 'Rotation 90° clockwise about (0,0)', isCorrect: false },
      { label: 'Reflection in the line y = x', isCorrect: false },
      { label: 'Translation by vector', math: '\\begin{pmatrix} -3 \\\\ -1 \\end{pmatrix}', isCorrect: false },
    ],
    hint: 'Check mapping of vertex (1, 2) to (-2, 1). Standard rule (x, y) -> (-y, x) is 90° anticlockwise about (0,0).',
    csecRubric: 'Checklist: state the rotation centre, angle and direction.',
  },
  {
    id: 'ident-4',
    title: 'Problem 4: Change the Size',
    objectLabel: 'Object TUV',
    imageLabel: 'Image WXY',
    objectVertexLabels: ['T', 'U', 'V'],
    imageVertexLabels: ['W', 'X', 'Y'],
    objectPolygon: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }],
    imagePolygon: [{ x: 2, y: 2 }, { x: 6, y: 2 }, { x: 2, y: 6 }],
    type: 'Enlargement',
    centrePoint: { x: 0, y: 0 },
    scaleFactor: 2,
    descriptionAnswer: 'Enlargement with scale factor 2, centre of enlargement (0, 0)',
    optionsType: ['Translation', 'Reflection', 'Rotation', 'Enlargement'],
    optionsDetails: [
      { label: 'Enlargement, scale factor 2, centre (0, 0)', isCorrect: true },
      { label: 'Enlargement, scale factor 0.5, centre (0, 0)', isCorrect: false },
      { label: 'Translation by vector', math: '\\begin{pmatrix} 1 \\\\ 1 \\end{pmatrix}', isCorrect: false },
      { label: 'Reflection in the line y = x', isCorrect: false },
    ],
    hint: 'Compare side lengths: object base is 2 units, image base is 4 units. Rays from (0,0) pass through corresponding vertices.',
    csecRubric: 'Checklist: state the enlargement centre and signed scale factor.',
  },
  {
    id: 'ident-5',
    title: 'Problem 5: Flip Across a Horizontal Line',
    objectLabel: 'Object GHI',
    imageLabel: 'Image JKL',
    objectVertexLabels: ['G', 'H', 'I'],
    imageVertexLabels: ['J', 'K', 'L'],
    objectPolygon: [{ x: -2, y: 3 }, { x: 2, y: 3 }, { x: 0, y: 5 }],
    imagePolygon: [{ x: -2, y: -1 }, { x: 2, y: -1 }, { x: 0, y: -3 }],
    type: 'Reflection',
    mirrorLine: { type: 'horizontal', value: 1, name: 'line y = 1' },
    descriptionAnswer: 'Reflection in the line y = 1',
    optionsType: ['Translation', 'Reflection', 'Rotation', 'Enlargement'],
    optionsDetails: [
      { label: 'Reflection in the horizontal line y = 1', isCorrect: true },
      { label: 'Reflection in the x-axis (y = 0)', isCorrect: false },
      { label: 'Translation by vector', math: '\\begin{pmatrix} 0 \\\\ -4 \\end{pmatrix}', isCorrect: false },
      { label: 'Rotation 180° about (0, 1)', isCorrect: false },
    ],
    hint: 'Object points at y = 3 map to y = -1. Midpoint is y = (3 + -1) / 2 = 1. The mirror line is y = 1.',
    csecRubric: 'Checklist: name the reflection and identify its mirror line.',
  },
  {
    id: 'ident-6',
    title: 'Problem 6: Half-Turn (180° Rotation)',
    objectLabel: 'Object MNO',
    imageLabel: 'Image ABC',
    objectVertexLabels: ['M', 'N', 'O'],
    imageVertexLabels: ['A', 'B', 'C'],
    objectPolygon: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 2, y: 3 }],
    imagePolygon: [{ x: -1, y: -1 }, { x: -3, y: -1 }, { x: -2, y: -3 }],
    type: 'Rotation',
    centrePoint: { x: 0, y: 0 },
    rotationAngle: '180°',
    descriptionAnswer: 'Rotation of 180° about the origin (0, 0)',
    optionsType: ['Translation', 'Reflection', 'Rotation', 'Enlargement'],
    optionsDetails: [
      { label: 'Rotation of 180° about the origin (0, 0)', isCorrect: true },
      { label: 'Reflection in the line y = -x', isCorrect: false },
      { label: 'Translation by vector', math: '\\begin{pmatrix} -2 \\\\ -2 \\end{pmatrix}', isCorrect: false },
      { label: 'Rotation of 90° clockwise about (0, 0)', isCorrect: false },
    ],
    hint: 'Notice (x, y) -> (-x, -y). The triangle is upside down. Side lengths are preserved, so it is a 180° rotation about (0,0).',
    csecRubric: 'Checklist: state the rotation centre and angle. For a half-turn, clockwise and anticlockwise describe the same rotation.',
  },
];

export const TransformationIdentification: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedDetailIndex, setSelectedDetailIndex] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showRays, setShowRays] = useState(true);
  const [score, setScore] = useState(0);
  const [solvedProblemIds, setSolvedProblemIds] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);

  const { saveQuizScore, toggleBookmark, isBookmarked: checkBookmarked } = useProgress();
  const { celebrate } = useCelebration();
  const current = PROBLEMS[currentIndex];
  const isQuestionBookmarked = checkBookmarked(current.id);

  const handleSelectType = (t: string) => {
    if (isSubmitted) return;
    setSelectedType(t);
  };

  const handleSelectDetail = (idx: number) => {
    if (isSubmitted) return;
    setSelectedDetailIndex(idx);
  };

  const handleSubmit = () => {
    if (selectedDetailIndex === null || isSubmitted) return;
    setIsSubmitted(true);
    const isCorrect = selectedType === current.type && current.optionsDetails[selectedDetailIndex].isCorrect;

    if (isCorrect) {
      celebrate();
      if (!solvedProblemIds.includes(current.id)) {
        setScore(prev => prev + 1);
        setSolvedProblemIds(prev => [...prev, current.id]);
      }
      setStreak(prev => prev + 1);
    } else {
      setStreak(0);
    }

    saveQuizScore(current.id, isCorrect ? 100 : 0);
  };

  const handleNext = () => {
    setIsSubmitted(false);
    setSelectedType(null);
    setSelectedDetailIndex(null);
    setShowHint(false);
    setCurrentIndex((prev) => (prev + 1) % PROBLEMS.length);
  };

  const isCurrentCorrect = selectedType === current.type && selectedDetailIndex !== null && current.optionsDetails[selectedDetailIndex]?.isCorrect;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[var(--surface)] to-[var(--surface-hover)] border border-[var(--border)] p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-[var(--primary)] text-xs font-bold uppercase tracking-wider mb-1">
            <Compass className="w-4 h-4" />
            <span>Transformation Practice Tool</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[var(--text)] tracking-tight">
            Transformation Identification Laboratory
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
            Use coordinate diagrams to identify the transformation and check whether its description is complete.
          </p>
        </div>

        {/* Stats & Score */}
        <div className="flex items-center space-x-3 self-start md:self-center">
          <div className="px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-center shadow-xs">
            <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">Score</span>
            <span className="text-base font-black text-[var(--primary)]">{score} / {PROBLEMS.length}</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/20 text-center shadow-xs">
            <span className="text-[10px] uppercase font-bold text-[var(--primary)] block">Streak</span>
            <span className="text-base font-black text-[var(--primary)] flex items-center justify-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {streak}
            </span>
          </div>
          <button
            onClick={() => toggleBookmark(current.id)}
            className={`p-2.5 rounded-xl border transition-all ${
              isQuestionBookmarked 
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' 
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
            }`}
            title={isQuestionBookmarked ? "Remove Bookmark" : "Save Question"}
          >
            {isQuestionBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main 2-Column Split: Coordinate Grid (60%) vs Interactive Analysis (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Prominent Interactive Coordinate Grid */}
        <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 shadow-xs flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-3 border-b border-[var(--border)] pb-3">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-black px-2 py-0.5 rounded-md bg-[var(--primary)]/10 text-[var(--primary)]">
                Problem {currentIndex + 1} of {PROBLEMS.length}
              </span>
              <span className="text-xs font-semibold text-[var(--text)] truncate">
                {current.title}
              </span>
            </div>
            <button
              onClick={() => setShowRays(!showRays)}
              className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-[var(--surface-hover)] border border-[var(--border)] text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              {showRays ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showRays ? 'Hide Rays' : 'Show Rays'}</span>
            </button>
          </div>

          <div className="w-full flex justify-center py-2">
            <InteractiveCoordinateGrid
              objectPolygon={current.objectPolygon}
              imagePolygon={current.imagePolygon}
              objectLabel={current.objectLabel}
              imageLabel={current.imageLabel}
              objectVertexLabels={current.objectVertexLabels}
              imageVertexLabels={current.imageVertexLabels}
              vector={showRays ? current.vector : undefined}
              mirrorLine={showRays ? current.mirrorLine : undefined}
              centrePoint={showRays ? current.centrePoint : undefined}
              centreLabel={showRays && current.centrePoint ? `Centre (${current.centrePoint.x}, ${current.centrePoint.y})` : undefined}
              showConstructionRays={showRays}
              width={460}
              height={440}
            />
          </div>

          {/* Coordinate Inspection Chips */}
          <div className="w-full grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-[var(--border)]">
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs">
              <div className="font-bold text-blue-600 dark:text-blue-400 mb-1 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                Object Vertices (T)
              </div>
              <div className="font-mono text-[11px] text-[var(--muted)] space-x-2">
                {current.objectPolygon.map((p, i) => (
                  <span key={i}>{current.objectVertexLabels[i] || 'A'}({p.x}, {p.y})</span>
                ))}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
              <div className="font-bold text-emerald-600 dark:text-emerald-400 mb-1 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Image Vertices (T')
              </div>
              <div className="font-mono text-[11px] text-[var(--muted)] space-x-2">
                {current.imagePolygon.map((p, i) => (
                  <span key={i}>{current.imageVertexLabels[i] || 'P'}({p.x}, {p.y})</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Step-by-step answer panel */}
        <div className="lg:col-span-5 space-y-4">
          {/* Step 1: Type Selection */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-2 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)] text-white flex items-center justify-center text-[10px]">1</span>
              Name the move
            </h3>
            <p className="text-xs text-[var(--text)] mb-3">
              Are the shapes the same size? Did the shape flip?
            </p>
            <div className="grid grid-cols-2 gap-2">
              {current.optionsType.map((t) => {
                const isSelected = selectedType === t;
                return (
                  <button
                    key={t}
                    disabled={isSubmitted}
                    onClick={() => handleSelectType(t)}
                    className={`p-3 rounded-xl border text-xs font-bold flex items-center space-x-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm'
                        : 'bg-[var(--surface-hover)] border-[var(--border)] text-[var(--text)] hover:bg-[var(--border)]'
                    }`}
                  >
                    {t === 'Translation' && <Move className="w-4 h-4" />}
                    {t === 'Reflection' && <FlipHorizontal className="w-4 h-4" />}
                    {t === 'Rotation' && <RotateCw className="w-4 h-4" />}
                    {t === 'Enlargement' && <Maximize className="w-4 h-4" />}
                    <span>{t}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Full Specification Options */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-2 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)] text-white flex items-center justify-center text-[10px]">2</span>
              Choose the Complete Description
            </h3>
            <p className="text-xs text-[var(--text)] mb-3">
              Select the complete single transformation description:
            </p>
            <div className="space-y-2">
              {current.optionsDetails.map((opt, idx) => {
                const isSelected = selectedDetailIndex === idx;
                let btnStyle = 'bg-[var(--surface-hover)] border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]';

                if (isSubmitted) {
                  if (opt.isCorrect) {
                    btnStyle = 'bg-emerald-500/10 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold';
                  } else if (isSelected && !opt.isCorrect) {
                    btnStyle = 'bg-rose-500/10 border-rose-500 text-rose-700 dark:text-rose-300';
                  }
                } else if (isSelected) {
                  btnStyle = 'bg-[var(--primary)]/10 border-[var(--primary)] text-[var(--primary)] font-bold';
                }

                return (
                  <button
                    key={idx}
                    disabled={isSubmitted}
                    onClick={() => handleSelectDetail(idx)}
                    className={`w-full text-left p-3 rounded-xl border text-xs flex items-center justify-between transition-all cursor-pointer ${btnStyle}`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center text-[9px] shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt.label}</span>
                      {opt.math && <MathText math={opt.math} className="font-bold ml-1" />}
                    </div>
                    {isSubmitted && opt.isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    )}
                    {isSubmitted && isSelected && !opt.isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Hint & Actions */}
            <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between">
              <button
                onClick={() => setShowHint(!showHint)}
                className="text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)] flex items-center space-x-1"
              >
                <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
              </button>

              {!isSubmitted ? (
                <button
                  onClick={handleSubmit}
                  disabled={selectedDetailIndex === null || selectedType === null}
                  className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold shadow-md shadow-[var(--primary)]/20 hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  Submit Description
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white text-xs font-bold shadow-md hover:opacity-90 flex items-center space-x-1.5 transition-all cursor-pointer"
                >
                  <span>Next Challenge</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {showHint && (
              <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                <span className="font-bold block mb-0.5">Examiner Hint:</span>
                {current.hint}
              </div>
            )}
          </div>

          {/* Feedback and answer checklist */}
          {isSubmitted && (
            <div className={`p-4 rounded-2xl border text-xs leading-relaxed animate-in fade-in duration-200 ${
              isCurrentCorrect
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-100'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-900 dark:text-rose-100'
            }`}>
              <div className="flex items-center space-x-2 font-black text-sm mb-1.5">
                {isCurrentCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Complete Description</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-500" />
                    <span>Incomplete or Incorrect Description</span>
                  </>
                )}
              </div>
              <div className="space-y-1.5 mt-2">
                <p>
                  <strong>Correct Statement:</strong> <MathText math={current.descriptionAnswer} />
                </p>
                <p className="text-[11px] opacity-90 border-t border-current/10 pt-1.5 mt-1.5">
                  <strong>Answer checklist:</strong> {current.csecRubric}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
