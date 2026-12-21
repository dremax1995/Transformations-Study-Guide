/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, FileText, RotateCcw, Undo2 } from 'lucide-react';
import { Polygon, Point } from '../../engine/mathEngine';
import { InteractiveCoordinateGrid } from '../math/InteractiveCoordinateGrid';
import { useCelebration } from '../common/CelebrationContext';
import { SignedNumberInput } from '../common/SignedNumberInput';

type PaperId = 'may-2024' | 'jan-2016' | 'may-2010' | 'may-2004' | 'jan-2007' | 'jan-2009-enlarge' | 'jan-2009-matrix';
type PaperPart = 'describe' | 'draw' | 'properties' | 'translate';

interface PaperQuestion {
  id: PaperId;
  season: string;
  question: string;
  partLabel: string;
  object: Polygon;
  objectName: string;
  objectVertexLabels: string[];
  referenceImage: Polygon;
  referenceName: string;
  referenceVertexLabels: string[];
  drawImage: Polygon;
  drawImageName: string;
  drawVertexLabels: string[];
  drawObject?: Polygon;
  drawObjectName?: string;
  drawObjectVertexLabels?: string[];
  adaptedNote?: string;
  gridMin: number;
  gridMax: number;
}

const QUESTIONS: PaperQuestion[] = [
  {
    id: 'may-2024',
    season: 'May/June 2024',
    question: 'Paper 02 · Question 3(c)',
    partLabel: 'Translation and reflection',
    object: [{ x: 2, y: 1 }, { x: 5, y: 1 }, { x: 5, y: 3 }, { x: 4, y: 3 }],
    objectName: 'Shape T',
    objectVertexLabels: ['A', 'B', 'C', 'D'],
    referenceImage: [{ x: 1, y: 2 }, { x: 1, y: 5 }, { x: 3, y: 5 }, { x: 3, y: 4 }],
    referenceName: 'Shape Q',
    referenceVertexLabels: ['P', 'Q', 'R', 'S'],
    drawImage: [{ x: 1, y: 7 }, { x: 4, y: 7 }, { x: 4, y: 9 }, { x: 3, y: 9 }],
    drawImageName: 'Image M',
    drawVertexLabels: ['M₁', 'M₂', 'M₃', 'M₄'],
    gridMin: 0,
    gridMax: 10,
  },
  {
    id: 'jan-2016',
    season: 'January 2016',
    question: 'Paper 02 · Question 5(b)',
    partLabel: 'Identify and draw',
    object: [{ x: 3, y: 2 }, { x: 6, y: 2 }, { x: 3, y: 4 }],
    objectName: 'Triangle ABC',
    objectVertexLabels: ['A', 'B', 'C'],
    referenceImage: [{ x: 2, y: -3 }, { x: 2, y: -6 }, { x: 4, y: -3 }],
    referenceName: 'Image A′B′C′',
    referenceVertexLabels: ['A′', 'B′', 'C′'],
    drawImage: [{ x: -1, y: 2 }, { x: -4, y: 2 }, { x: -1, y: 4 }],
    drawImageName: 'Image A′′B′′C′′',
    drawVertexLabels: ['A′′', 'B′′', 'C′′'],
    gridMin: -7,
    gridMax: 7,
  },
  {
    id: 'may-2010',
    season: 'May/June 2010',
    question: 'Paper 02 · Question 6(b)',
    partLabel: 'Describe a rotation',
    object: [{ x: 1, y: 3 }, { x: 2, y: 1 }, { x: 1, y: 1 }],
    objectName: 'Triangle LMN',
    objectVertexLabels: ['L', 'M', 'N'],
    referenceImage: [{ x: -3, y: 1 }, { x: -1, y: 2 }, { x: -1, y: 1 }],
    referenceName: 'Image L′M′N′',
    referenceVertexLabels: ['L′', 'M′', 'N′'],
    drawImage: [{ x: -3, y: 1 }, { x: -1, y: 2 }, { x: -1, y: 1 }],
    drawImageName: 'Image',
    drawVertexLabels: ['L′', 'M′', 'N′'],
    gridMin: -5,
    gridMax: 5,
  },
  {
    id: 'may-2004',
    season: 'May 2004',
    question: 'Paper 02 · Question 14',
    partLabel: 'Reflections and matrices',
    object: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }],
    objectName: 'Triangle P',
    objectVertexLabels: ['P₁', 'P₂', 'P₃'],
    referenceImage: [{ x: 1, y: -1 }, { x: 1, y: -3 }, { x: 3, y: -1 }],
    referenceName: 'Triangle R',
    referenceVertexLabels: ['R₁', 'R₂', 'R₃'],
    drawObject: [{ x: -1, y: 1 }, { x: -3, y: 1 }, { x: -1, y: 3 }],
    drawObjectName: 'Triangle Q',
    drawObjectVertexLabels: ['Q₁', 'Q₂', 'Q₃'],
    drawImage: [{ x: -1, y: -1 }, { x: -3, y: -1 }, { x: -1, y: -3 }],
    drawImageName: 'Triangle S',
    drawVertexLabels: ['S₁', 'S₂', 'S₃'],
    adaptedNote: 'Legacy archive item: matrix questions are excluded from the May/June 2027 CSEC syllabus. The supplied paper refers to an answer-sheet diagram that is not in the archive; this digital redraw uses triangle P, with Q provided for the final reflection.',
    gridMin: -5,
    gridMax: 5,
  },
  {
    id: 'jan-2007',
    season: 'January 2007',
    question: 'Paper 02 · Question 5(b)',
    partLabel: 'Reflection and 180° rotation',
    object: [{ x: 2, y: 2 }, { x: 4, y: 2 }, { x: 2, y: 3 }],
    objectName: 'Triangle ABC',
    objectVertexLabels: ['A', 'B', 'C'],
    referenceImage: [{ x: 2, y: 6 }, { x: 4, y: 6 }, { x: 2, y: 5 }],
    referenceName: 'Triangle A′B′C′',
    referenceVertexLabels: ['A′', 'B′', 'C′'],
    drawObject: [{ x: 2, y: 6 }, { x: 4, y: 6 }, { x: 2, y: 5 }],
    drawObjectName: 'Triangle A′B′C′',
    drawObjectVertexLabels: ['A′', 'B′', 'C′'],
    drawImage: [{ x: 8, y: 2 }, { x: 6, y: 2 }, { x: 8, y: 3 }],
    drawImageName: 'Triangle A″B″C″',
    drawVertexLabels: ['A″', 'B″', 'C″'],
    adaptedNote: 'The supplied paper refers to an answer-sheet diagram that is not in the archive. The app redraws triangle ABC and its reflection so you can practise the same steps.',
    gridMin: -1,
    gridMax: 10,
  },
  {
    id: 'jan-2009-enlarge',
    season: 'January 2009',
    question: 'Paper 02 · Question 9',
    partLabel: 'Translation and enlargement',
    object: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }],
    objectName: 'Shape L',
    objectVertexLabels: ['L₁', 'L₂', 'L₃'],
    referenceImage: [{ x: 3, y: 0 }, { x: 5, y: 0 }, { x: 3, y: 2 }],
    referenceName: 'Shape M',
    referenceVertexLabels: ['M₁', 'M₂', 'M₃'],
    drawImage: [{ x: 1, y: 3 }, { x: 5, y: 3 }, { x: 1, y: 7 }],
    drawImageName: 'Shape N',
    drawVertexLabels: ['N₁', 'N₂', 'N₃'],
    adaptedNote: 'The answer-sheet graph is not in the supplied archive. L, M and N are redrawn for this practice version.',
    gridMin: -2,
    gridMax: 8,
  },
  {
    id: 'jan-2009-matrix',
    season: 'January 2009',
    question: 'Paper 02 · Question 14(b)',
    partLabel: 'Combined transformations with matrices',
    object: [{ x: 1, y: 2 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
    objectName: 'Triangle ABC',
    objectVertexLabels: ['A', 'B', 'C'],
    referenceImage: [],
    referenceName: 'Image',
    referenceVertexLabels: ['A′', 'B′', 'C′'],
    drawImage: [{ x: -2, y: 4 }, { x: -2, y: 2 }, { x: -4, y: 2 }],
    drawImageName: 'Image A′B′C′',
    drawVertexLabels: ['A′', 'B′', 'C′'],
    adaptedNote: 'Legacy archive item: matrix questions are excluded from the May/June 2027 CSEC syllabus. The paper gives A(1, 2), B(1, 1) and C(2, 1), redrawn on the app grid.',
    gridMin: -6,
    gridMax: 6,
  },
];

const JAN_2016_COORDINATES: Array<[string, number]> = [
  ['A.x', 3], ['A.y', 2], ['B.x', 6], ['B.y', 2], ['C.x', 3], ['C.y', 4],
  ['A′.x', 2], ['A′.y', -3], ['B′.x', 2], ['B′.y', -6], ['C′.x', 4], ['C′.y', -3],
];

const samePointSet = (actual: Polygon, expected: Polygon) =>
  actual.length === expected.length &&
  expected.every((point, index) => actual[index]?.x === point.x && actual[index]?.y === point.y);

export const PastPapersPage: React.FC = () => {
  const { celebrate } = useCelebration();
  const [paperId, setPaperId] = useState<PaperId>('may-2024');
  const [part, setPart] = useState<PaperPart>('describe');
  const [answerChoice, setAnswerChoice] = useState('');
  const [answerPoints, setAnswerPoints] = useState<Polygon>([]);
  const [centreX, setCentreX] = useState('');
  const [centreY, setCentreY] = useState('');
  const [angle, setAngle] = useState('');
  const [direction, setDirection] = useState('');
  const [secondaryChoice, setSecondaryChoice] = useState('');
  const [vectorX, setVectorX] = useState('');
  const [vectorY, setVectorY] = useState('');
  const [scaleFactor, setScaleFactor] = useState('');
  const [vertexAnswers, setVertexAnswers] = useState<Record<string, string>>({});
  const [answerLineX, setAnswerLineX] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'try-again' | null>(null);

  const question = QUESTIONS.find(item => item.id === paperId) ?? QUESTIONS[0];
  const isDrawing = paperId === 'may-2004' || (
    part === 'draw' && paperId !== 'may-2010' && paperId !== 'jan-2009-enlarge'
  );
  const expectedDrawing = paperId === 'may-2004' && part === 'describe' ? question.referenceImage : question.drawImage;
  const imageName = isDrawing
    ? paperId === 'may-2004' && part === 'describe' ? question.referenceName : question.drawImageName
    : paperId === 'jan-2009-enlarge' && part === 'draw' ? question.drawImageName : question.referenceName;
  const imageLabels = isDrawing
    ? paperId === 'may-2004' && part === 'describe' ? question.referenceVertexLabels : question.drawVertexLabels
    : paperId === 'jan-2009-enlarge' && part === 'draw' ? question.drawVertexLabels : question.referenceVertexLabels;
  const graphImage = isDrawing
    ? answerPoints
    : paperId === 'jan-2009-enlarge' && part === 'draw' ? question.drawImage : question.referenceImage;
  const usesDrawObject = (paperId === 'may-2004' && part === 'draw') || (paperId === 'jan-2007' && part === 'draw');
  const graphObject = usesDrawObject ? question.drawObject ?? question.object : question.object;
  const graphObjectName = usesDrawObject ? question.drawObjectName ?? question.objectName : question.objectName;
  const graphObjectLabels = usesDrawObject ? question.drawObjectVertexLabels ?? question.objectVertexLabels : question.objectVertexLabels;

  const resetAnswers = () => {
    setAnswerChoice('');
    setAnswerPoints([]);
    setCentreX('');
    setCentreY('');
    setAngle('');
    setDirection('');
    setSecondaryChoice('');
    setVectorX('');
    setVectorY('');
    setScaleFactor('');
    setVertexAnswers({});
    setAnswerLineX('');
    setFeedback(null);
  };

  const changePaper = (id: PaperId) => {
    setPaperId(id);
    setPart('describe');
    resetAnswers();
  };

  const changePart = (nextPart: PaperPart) => {
    setPart(nextPart);
    resetAnswers();
  };

  const addPlotPoint = (point: Point) => {
    if (!isDrawing) return;
    setAnswerPoints(current => {
      if (current.length >= expectedDrawing.length) return current;
      if (current.some(existing => existing.x === point.x && existing.y === point.y)) return current;
      return [...current, point];
    });
    setFeedback(null);
  };

  const checkAnswer = () => {
    let correct = false;
    if (paperId === 'may-2024' && part === 'describe') correct = answerChoice === 'reflection-y=x';
    else if (paperId === 'may-2024' && part === 'draw') correct = samePointSet(answerPoints, question.drawImage);
    else if (paperId === 'jan-2016' && part === 'describe') {
      const coordinatesCorrect = JAN_2016_COORDINATES.every(([key, value]) => vertexAnswers[key]?.trim() !== '' && Number(vertexAnswers[key]) === value);
      correct = coordinatesCorrect && answerChoice === 'rotation-cw-origin';
    } else if (paperId === 'jan-2016' && part === 'draw') {
      correct = samePointSet(answerPoints, question.drawImage) && secondaryChoice === 'same-shape-size' && answerLineX.trim() !== '' && Number(answerLineX) === 1;
    }
    else if (paperId === 'may-2004' && part === 'describe') correct = samePointSet(answerPoints, question.referenceImage) && answerChoice === 'rotation-cw-origin';
    else if (paperId === 'may-2004' && part === 'draw') correct = samePointSet(answerPoints, question.drawImage) && answerChoice === 'matrix-half-turn';
    else if (paperId === 'jan-2007' && part === 'describe') correct = answerChoice === 'mirror-y4';
    else if (paperId === 'jan-2007' && part === 'draw') correct = samePointSet(answerPoints, question.drawImage) && answerChoice === 'reflection-x5';
    else if (paperId === 'jan-2009-enlarge' && part === 'describe') correct = vectorX.trim() !== '' && vectorY.trim() !== '' && Number(vectorX) === 2 && Number(vectorY) === -1;
    else if (paperId === 'jan-2009-enlarge' && part === 'draw') correct = centreX.trim() !== '' && centreY.trim() !== '' && scaleFactor.trim() !== '' && Number(centreX) === 1 && Number(centreY) === -1 && Number(scaleFactor) === 2;
    else if (paperId === 'jan-2009-matrix' && part === 'describe') correct = answerChoice === 'enlargement-2-origin' && secondaryChoice === 'combined-matrix';
    else if (paperId === 'jan-2009-matrix' && part === 'draw') correct = samePointSet(answerPoints, question.drawImage);
    else if (paperId === 'may-2010' && part === 'describe') {
      correct = centreX.trim() !== '' && centreY.trim() !== '' && Number(centreX) === 0 && Number(centreY) === 0 && angle === '90' && direction === 'anticlockwise';
    } else if (paperId === 'may-2010' && part === 'properties') {
      correct = answerChoice === 'equal-sides' && secondaryChoice === 'equal-angles';
    } else if (paperId === 'may-2010' && part === 'translate') {
      correct = centreX.trim() !== '' && centreY.trim() !== '' && Number(centreX) === 2 && Number(centreY) === 1;
    }
    setFeedback(correct ? 'correct' : 'try-again');
    if (correct) celebrate();
  };

  const partButtons = paperId === 'may-2024'
    ? [{ id: 'describe' as const, label: 'Part (i): Describe' }, { id: 'draw' as const, label: 'Part (ii): Draw the image' }]
    : paperId === 'jan-2016'
      ? [{ id: 'describe' as const, label: 'Parts (i)–(iii): Identify' }, { id: 'draw' as const, label: 'Part (iv): Draw the reflection' }]
      : paperId === 'may-2004'
        ? [{ id: 'describe' as const, label: 'Parts (i)–(iii): Draw R' }, { id: 'draw' as const, label: 'Parts (iv)–(v): Draw S and matrix' }]
        : paperId === 'jan-2007'
          ? [{ id: 'describe' as const, label: 'Part (i): Mirror line' }, { id: 'draw' as const, label: 'Parts (ii)–(iii): Image' }]
          : paperId === 'jan-2009-enlarge'
            ? [{ id: 'describe' as const, label: 'Part (i): Translation' }, { id: 'draw' as const, label: 'Part (ii): Enlargement' }]
            : paperId === 'jan-2009-matrix'
              ? [{ id: 'describe' as const, label: 'Parts (i)–(ii): Effect and matrix' }, { id: 'draw' as const, label: 'Part (iii): Image coordinates' }]
              : paperId === 'may-2010'
                ? [{ id: 'describe' as const, label: 'Part (i): Rotation' }, { id: 'properties' as const, label: 'Part (ii): Relationships' }, { id: 'translate' as const, label: 'Part (iii): Translate L' }]
                : [{ id: 'describe' as const, label: 'Part (i): Describe the rotation' }];

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-24 text-[var(--text)]">
      <header className="flex flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
            <FileText className="h-4 w-4" />
            <span>CSEC past-paper practice</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight sm:text-4xl">Past Paper Practice</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Choose a paper, read the question, and show your working on the grid.
          </p>
        </div>
        <button
          type="button"
          onClick={resetAnswers}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-4 py-2.5 text-xs font-bold text-[var(--text)] hover:border-[var(--primary)]"
        >
          <RotateCcw className="h-4 w-4" />
          Start this part again
        </button>
      </header>

      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xs sm:p-7">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {QUESTIONS.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={paperId === item.id}
              onClick={() => changePaper(item.id)}
              className={`rounded-2xl border p-4 text-left transition-colors ${paperId === item.id ? 'border-[var(--primary)] bg-[var(--primary)]/10' : 'border-[var(--border)] bg-[var(--surface-hover)] hover:border-[var(--primary)]'}`}
            >
              <span className="block text-xs font-black uppercase tracking-wider text-[var(--primary)]">{item.season}</span>
              <span className="mt-1 block text-sm font-black">{item.question}</span>
              <span className="mt-1 block text-xs text-[var(--muted)]">{item.partLabel}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 border-b border-[var(--border)] pb-4">
          <p className="text-xs font-black uppercase tracking-wider text-[var(--primary)]">CSEC Mathematics · {question.season}</p>
          <h2 className="mt-1 text-lg font-black sm:text-xl">{question.question}</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">The original papers stay in your private collection; this practice page contains the question activities only.</p>
          {question.adaptedNote && <p className="mt-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5 text-xs leading-relaxed text-[var(--muted)]">{question.adaptedNote}</p>}
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Choose a question part">
          {partButtons.map(item => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={part === item.id}
              onClick={() => changePart(item.id)}
              className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${part === item.id ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)]'}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-5">
            {paperId === 'may-2024' && part === 'describe' && (
              <>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                  <p className="text-sm font-semibold leading-relaxed">
                    Shape Q is the image of shape T. Describe the move fully.
                  </p>
                  <label htmlFor="paper-2024-transform" className="mt-4 block text-xs font-bold text-[var(--muted)]">Choose the move:</label>
                  <select id="paper-2024-transform" value={answerChoice} onChange={event => { setAnswerChoice(event.target.value); setFeedback(null); }} className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)]">
                    <option value="">Choose an answer…</option>
                    <option value="reflection-y=x">Reflection in the line y = x</option>
                    <option value="reflection-y=-x">Reflection in the line y = −x</option>
                    <option value="translation">Translation</option>
                    <option value="rotation">Rotation about the origin</option>
                  </select>
                </div>
                <p className="rounded-xl border border-[var(--primary)]/20 bg-[var(--primary)]/5 p-3 text-xs leading-relaxed">
                  Check what happens to the x- and y-coordinates of matching corners.
                </p>
              </>
            )}

            {isDrawing && (
              <>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                  <p className="text-sm font-semibold leading-relaxed">
                    {paperId === 'may-2024' && 'Translate shape T by the vector shown and label the image M.'}
                    {paperId === 'jan-2016' && 'Draw the line x = 1 and triangle A″B″C″, the image of ABC after reflection in the line x = 1.'}
                    {paperId === 'may-2004' && part === 'describe' && 'Reflect triangle P in the y-axis and label its image Q. Then reflect Q in y = x and label its image R. Plot R and describe fully the single transformation from P to R. The app asks you to plot the final image directly.'}
                    {paperId === 'may-2004' && part === 'draw' && 'Reflect triangle Q in the x-axis and label its image S. Write down the 2 × 2 matrix for the transformation which maps triangle P onto triangle S.'}
                    {paperId === 'jan-2007' && 'Triangle A′B′C′ is mapped by a 180° rotation about (5, 4). Plot A″B″C″, then state the transformation that maps ABC onto A″B″C″.'}
                    {paperId === 'jan-2009-matrix' && 'Using the combined transformation, determine the coordinates of the image triangle. Plot its three vertices on the grid.'}
                  </p>
                  <p className="mt-3 text-xs text-[var(--muted)]">Plot the corners in this order: {imageLabels.join(', ')}. Each point snaps to a grid intersection.</p>
                  {paperId === 'may-2004' && <p className="mt-2 text-xs text-[var(--muted)]">Q is supplied as the starting image for this digital version.</p>}
                  {paperId === 'jan-2016' && (
                    <label htmlFor="paper-2016-line" className="mt-4 flex items-center gap-2 text-xs font-bold text-[var(--muted)]">
                      <span>Draw the vertical line x =</span>
                      <div className="w-24">
                        <SignedNumberInput id="paper-2016-line" aria-label="Vertical mirror line x value" step="any" value={answerLineX} onChange={value => { setAnswerLineX(value); setFeedback(null); }} containerClassName="rounded-lg" className="px-2 py-2 text-center text-sm text-[var(--text)]" />
                      </div>
                    </label>
                  )}
                  {paperId === 'may-2024' && (
                    <p className="mt-2 text-sm font-semibold">
                      Translation vector:
                      <span aria-hidden="true" className="mx-1 text-2xl align-middle">[</span><span className="inline-flex flex-col align-middle text-center font-mono leading-none"><span>−1</span><span className="my-0.5 border-t border-current" /><span>6</span></span><span aria-hidden="true" className="mx-1 text-2xl align-middle">]</span>
                    </p>
                  )}
                  {paperId === 'may-2004' && part === 'describe' && (
                    <label htmlFor="paper-2004-combined" className="mt-4 block text-xs font-bold text-[var(--muted)]">Transformation from P to R
                      <select id="paper-2004-combined" value={answerChoice} onChange={event => { setAnswerChoice(event.target.value); setFeedback(null); }} className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)]">
                        <option value="">Choose the full description…</option>
                        <option value="rotation-cw-origin">Rotation 90° clockwise about (0, 0)</option>
                        <option value="rotation-acw-origin">Rotation 90° anticlockwise about (0, 0)</option>
                        <option value="reflection">Reflection in y = x</option>
                      </select>
                    </label>
                  )}
                  {paperId === 'may-2004' && part === 'draw' && (
                    <label htmlFor="paper-2004-matrix" className="mt-4 block text-xs font-bold text-[var(--muted)]">Matrix for P to S
                      <select id="paper-2004-matrix" value={answerChoice} onChange={event => { setAnswerChoice(event.target.value); setFeedback(null); }} className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)]">
                        <option value="">Choose a matrix…</option>
                        <option value="matrix-half-turn">[[-1, 0], [0, -1]]</option>
                        <option value="matrix-reflect-x">[[1, 0], [0, -1]]</option>
                        <option value="matrix-reflect-y">[[-1, 0], [0, 1]]</option>
                      </select>
                    </label>
                  )}
                  {paperId === 'jan-2016' && part === 'draw' && (
                    <label htmlFor="paper-2016-relationship" className="mt-4 block text-xs font-bold text-[var(--muted)]">State one relationship among the three triangles
                      <select id="paper-2016-relationship" value={secondaryChoice} onChange={event => { setSecondaryChoice(event.target.value); setFeedback(null); }} className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)]">
                        <option value="">Choose a relationship…</option>
                        <option value="same-shape-size">All three triangles have the same shape and size</option>
                        <option value="different-sizes">The triangles have different sizes</option>
                        <option value="different-shapes">The triangles have different shapes</option>
                      </select>
                    </label>
                  )}
                  {paperId === 'jan-2007' && part === 'draw' && (
                    <label htmlFor="paper-2007-combined" className="mt-4 block text-xs font-bold text-[var(--muted)]">Transformation from ABC to A″B″C″
                      <select id="paper-2007-combined" value={answerChoice} onChange={event => { setAnswerChoice(event.target.value); setFeedback(null); }} className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)]">
                        <option value="">Choose a transformation…</option>
                        <option value="reflection-x5">Reflection in x = 5</option>
                        <option value="reflection-y4">Reflection in y = 4</option>
                        <option value="rotation-half">Rotation 180° about (5, 4)</option>
                      </select>
                    </label>
                  )}
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => { setAnswerPoints(points => points.slice(0, -1)); setFeedback(null); }} disabled={!answerPoints.length} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-3 py-2 text-xs font-bold disabled:opacity-40"><Undo2 className="h-3.5 w-3.5" />Undo point</button>
                  <button type="button" onClick={() => { setAnswerPoints([]); setFeedback(null); }} disabled={!answerPoints.length} className="rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-3 py-2 text-xs font-bold disabled:opacity-40">Clear drawing</button>
                </div>
                <p className="text-xs text-[var(--muted)]">Corners plotted: {answerPoints.length} of {expectedDrawing.length}</p>
              </>
            )}

            {paperId === 'jan-2016' && part === 'describe' && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                <p className="text-sm font-semibold leading-relaxed">Write down the coordinates of the vertices of triangle ABC and triangle A′B′C′. Then describe FULLY the transformation that maps ABC onto A′B′C′.</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {[
                    { title: 'Triangle ABC', vertices: [{ label: 'A', keys: ['A.x', 'A.y'] }, { label: 'B', keys: ['B.x', 'B.y'] }, { label: 'C', keys: ['C.x', 'C.y'] }] },
                    { title: 'Triangle A′B′C′', vertices: [{ label: 'A′', keys: ['A′.x', 'A′.y'] }, { label: 'B′', keys: ['B′.x', 'B′.y'] }, { label: 'C′', keys: ['C′.x', 'C′.y'] }] },
                  ].map(group => (
                    <fieldset key={group.title} className="rounded-xl border border-[var(--border)] p-3">
                      <legend className="px-1 text-xs font-bold">{group.title}</legend>
                      <div className="space-y-2">
                        {group.vertices.map(vertex => (
                          <div key={vertex.label} className="flex items-center gap-2 text-xs font-semibold">
                            <span className="w-5">{vertex.label}</span>
                            <span aria-hidden="true">(</span>
                            <SignedNumberInput step="any" value={vertexAnswers[vertex.keys[0]] ?? ''} onChange={value => { setVertexAnswers(current => ({ ...current, [vertex.keys[0]]: value })); setFeedback(null); }} aria-label={vertex.label + ' x-coordinate'} containerClassName="rounded-lg" className="px-1.5 py-2 text-center text-sm text-[var(--text)]" />
                            <span aria-hidden="true">,</span>
                            <SignedNumberInput step="any" value={vertexAnswers[vertex.keys[1]] ?? ''} onChange={value => { setVertexAnswers(current => ({ ...current, [vertex.keys[1]]: value })); setFeedback(null); }} aria-label={vertex.label + ' y-coordinate'} containerClassName="rounded-lg" className="px-1.5 py-2 text-center text-sm text-[var(--text)]" />
                            <span aria-hidden="true">)</span>
                          </div>
                        ))}
                      </div>
                    </fieldset>
                  ))}
                </div>
                <label htmlFor="paper-2016-transform" className="mt-4 block text-xs font-bold text-[var(--muted)]">Full description</label>
                <select id="paper-2016-transform" value={answerChoice} onChange={event => { setAnswerChoice(event.target.value); setFeedback(null); }} className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)]">
                  <option value="">Choose a full description…</option>
                  <option value="rotation-cw-origin">Rotation 90° clockwise about (0, 0)</option>
                  <option value="rotation-acw-origin">Rotation 90° anticlockwise about (0, 0)</option>
                  <option value="reflection">Reflection in the line y = x</option>
                  <option value="translation">Translation by a vector</option>
                </select>
              </div>
            )}


            {paperId === 'jan-2007' && part === 'describe' && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                <p className="text-sm font-semibold leading-relaxed">Triangle ABC is mapped onto triangle A′B′C′ under a reflection. Write down the equation of the mirror line.</p>
                <label htmlFor="paper-2007-line" className="mt-4 block text-xs font-bold text-[var(--muted)]">Mirror line</label>
                <select id="paper-2007-line" value={answerChoice} onChange={event => { setAnswerChoice(event.target.value); setFeedback(null); }} className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)]">
                  <option value="">Choose a line…</option>
                  <option value="mirror-y4">y = 4</option>
                  <option value="mirror-x4">x = 4</option>
                  <option value="mirror-y2">y = 2</option>
                </select>
              </div>
            )}

            {paperId === 'jan-2009-enlarge' && part === 'describe' && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                <p className="text-sm font-semibold leading-relaxed">L is mapped onto M by a translation. State, in column-vector form, the vector which represents the translation.</p>
                <label className="mt-4 block text-xs font-bold text-[var(--muted)]">Translation vector</label>
                <div className="mt-1.5 flex items-center gap-2">
                  <span aria-hidden="true" className="text-3xl leading-none">[</span>
                  <div className="flex flex-col gap-1 w-24">
                    <SignedNumberInput step="any" value={vectorX} onChange={value => { setVectorX(value); setFeedback(null); }} aria-label="Translation vector x component" containerClassName="rounded-lg" className="px-2 py-2 text-center text-sm text-[var(--text)]" />
                    <SignedNumberInput step="any" value={vectorY} onChange={value => { setVectorY(value); setFeedback(null); }} aria-label="Translation vector y component" containerClassName="rounded-lg" className="px-2 py-2 text-center text-sm text-[var(--text)]" />
                  </div>
                  <span aria-hidden="true" className="text-3xl leading-none">]</span>
                </div>
              </div>
            )}

            {paperId === 'jan-2009-enlarge' && part === 'draw' && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                <p className="text-sm font-semibold leading-relaxed">L is mapped onto N by an enlargement. Find the centre of enlargement and state its coordinates and the scale factor.</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <label className="text-xs font-bold text-[var(--muted)] space-y-1">
                    <span>Centre x</span>
                    <SignedNumberInput aria-label="Enlargement centre x" step="any" value={centreX} onChange={value => { setCentreX(value); setFeedback(null); }} containerClassName="rounded-lg" className="px-2 py-2 text-center text-sm text-[var(--text)]" />
                  </label>
                  <label className="text-xs font-bold text-[var(--muted)] space-y-1">
                    <span>Centre y</span>
                    <SignedNumberInput aria-label="Enlargement centre y" step="any" value={centreY} onChange={value => { setCentreY(value); setFeedback(null); }} containerClassName="rounded-lg" className="px-2 py-2 text-center text-sm text-[var(--text)]" />
                  </label>
                </div>
                <label className="mt-3 block text-xs font-bold text-[var(--muted)] space-y-1">
                  <span>Scale factor</span>
                  <SignedNumberInput aria-label="Scale factor" step="any" value={scaleFactor} onChange={value => { setScaleFactor(value); setFeedback(null); }} containerClassName="rounded-lg" className="px-3 py-2 text-center text-sm text-[var(--text)]" />
                </label>
              </div>
            )}

            {paperId === 'jan-2009-matrix' && part === 'describe' && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                  <p className="text-sm font-semibold leading-relaxed">Triangle ABC undergoes two successive transformations, V followed by W, where V = [[2, 0], [0, 2]] and W = [[−1, 0], [0, 1]]. State the effect of V on ABC.</p>
                  <select aria-label="Effect of transformation V" value={answerChoice} onChange={event => { setAnswerChoice(event.target.value); setFeedback(null); }} className="mt-3 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)]">
                    <option value="">Choose the effect of V…</option>
                    <option value="enlargement-2-origin">Enlargement, scale factor 2, centre (0, 0)</option>
                    <option value="reflection-y-axis">Reflection in the y-axis</option>
                    <option value="rotation-origin">Rotation 90° about the origin</option>
                  </select>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                  <p className="text-sm font-semibold leading-relaxed">Determine the 2 × 2 matrix for the combined transformation V followed by W.</p>
                  <select aria-label="Combined transformation matrix" value={secondaryChoice} onChange={event => { setSecondaryChoice(event.target.value); setFeedback(null); }} className="mt-3 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)]">
                    <option value="">Choose a matrix…</option>
                    <option value="combined-matrix">[[-2, 0], [0, 2]]</option>
                    <option value="matrix-v-first">[[2, 0], [0, 2]]</option>
                    <option value="matrix-w-only">[[-1, 0], [0, 1]]</option>
                  </select>
                </div>
              </div>
            )}

            {paperId === 'may-2010' && part === 'describe' && (
              <>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                  <p className="text-sm font-semibold leading-relaxed">Describe the rotation FULLY by stating the centre, angle and direction.</p>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <label className="text-xs font-bold text-[var(--muted)] space-y-1">
                      <span>Centre x</span>
                      <SignedNumberInput aria-label="Rotation centre x" step="any" value={centreX} onChange={value => { setCentreX(value); setFeedback(null); }} containerClassName="rounded-lg" className="px-2 py-2 text-center text-sm text-[var(--text)]" />
                    </label>
                    <label className="text-xs font-bold text-[var(--muted)] space-y-1">
                      <span>Centre y</span>
                      <SignedNumberInput aria-label="Rotation centre y" step="any" value={centreY} onChange={value => { setCentreY(value); setFeedback(null); }} containerClassName="rounded-lg" className="px-2 py-2 text-center text-sm text-[var(--text)]" />
                    </label>
                  </div>
                  <label htmlFor="paper-2010-angle" className="mt-3 block text-xs font-bold text-[var(--muted)]">Angle</label>
                  <select id="paper-2010-angle" value={angle} onChange={event => { setAngle(event.target.value); setFeedback(null); }} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]">
                    <option value="">Choose an angle…</option><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option>
                  </select>
                  <label htmlFor="paper-2010-direction" className="mt-3 block text-xs font-bold text-[var(--muted)]">Direction</label>
                  <select id="paper-2010-direction" value={direction} onChange={event => { setDirection(event.target.value); setFeedback(null); }} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]">
                    <option value="">Choose a direction…</option><option value="clockwise">Clockwise</option><option value="anticlockwise">Anticlockwise</option>
                  </select>
                </div>
                <p className="rounded-xl border border-[var(--primary)]/20 bg-[var(--primary)]/5 p-3 text-xs leading-relaxed text-[var(--muted)]">Read how a matching corner moves. Use the grid to find the centre.</p>
              </>
            )}

            {paperId === 'may-2010' && part === 'properties' && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                <p className="text-sm font-semibold leading-relaxed">State TWO geometric relationships between triangle LMN and its image, triangle L′M′N′.</p>
                <label className="mt-4 block text-xs font-bold text-[var(--muted)]">Relationship 1</label>
                <select value={answerChoice} onChange={event => { setAnswerChoice(event.target.value); setFeedback(null); }} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]">
                  <option value="">Choose a relationship…</option><option value="equal-sides">Corresponding side lengths are equal</option><option value="different-sides">Corresponding side lengths are different</option><option value="different-angles">Corresponding angles are different</option>
                </select>
                <label className="mt-3 block text-xs font-bold text-[var(--muted)]">Relationship 2</label>
                <select value={secondaryChoice} onChange={event => { setSecondaryChoice(event.target.value); setFeedback(null); }} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]">
                  <option value="">Choose another relationship…</option><option value="equal-angles">Corresponding angles are equal</option><option value="same-orientation">The triangles have the same orientation</option><option value="different-angles">Corresponding angles are different</option>
                </select>
              </div>
            )}

            {paperId === 'may-2010' && part === 'translate' && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                <p className="text-sm font-semibold leading-relaxed">Triangle LMN is translated by the vector shown. Determine the coordinates of the image of point L.</p>
                <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold">
                  Translation vector
                  <span aria-hidden="true" className="text-3xl leading-none">[</span>
                  <span className="inline-flex flex-col text-center font-mono leading-none"><span>1</span><span className="my-0.5 border-t border-current" /><span>−2</span></span>
                  <span aria-hidden="true" className="text-3xl leading-none">]</span>
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <label className="text-xs font-bold text-[var(--muted)] space-y-1">
                    <span>Image x-coordinate</span>
                    <SignedNumberInput aria-label="Image x-coordinate" step="any" value={centreX} onChange={value => { setCentreX(value); setFeedback(null); }} containerClassName="rounded-lg" className="px-2 py-2 text-center text-sm text-[var(--text)]" />
                  </label>
                  <label className="text-xs font-bold text-[var(--muted)] space-y-1">
                    <span>Image y-coordinate</span>
                    <SignedNumberInput aria-label="Image y-coordinate" step="any" value={centreY} onChange={value => { setCentreY(value); setFeedback(null); }} containerClassName="rounded-lg" className="px-2 py-2 text-center text-sm text-[var(--text)]" />
                  </label>
                </div>
              </div>
            )}


            <button type="button" onClick={checkAnswer} className="w-full rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95">Check my answer</button>
            {feedback && (
              <div className={`flex items-start gap-2 rounded-xl border p-3 text-sm font-semibold ${feedback === 'correct' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200' : 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200'}`} role="status" aria-live="polite">
                {feedback === 'correct' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <span aria-hidden="true">💡</span>}
                <span>{feedback === 'correct' ? 'That’s right! Compare your graph with the matching shapes.' : 'Not quite yet. Check the matching corners and try again.'}</span>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-2 sm:p-4 lg:col-span-7">
            <InteractiveCoordinateGrid
              objectPolygon={graphObject}
              imagePolygon={graphImage.length ? graphImage : undefined}
              objectLabel={graphObjectName}
              imageLabel={imageName}
              objectVertexLabels={graphObjectLabels}
              imageVertexLabels={imageLabels}
              showObjectCoordinates={false}
              showImageCoordinates={false}
              onPlotPoint={isDrawing ? addPlotPoint : undefined}
              mirrorLine={paperId === 'jan-2016' && part === 'draw' && answerLineX.trim() !== '' ? { type: 'vertical', value: Number(answerLineX), name: `x = ${answerLineX}` } : undefined}
              gridSnap
              width={500}
              height={500}
              gridMin={question.gridMin}
              gridMax={question.gridMax}
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-black">Questions from your collection</h2>
        <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">Seven transformation questions are now included from the papers in your archive. Where a supplied paper refers to a missing answer-sheet diagram, the app labels its redrawn practice version. The original PDFs stay outside the app, so students cannot open or download your copies.</p>
      </section>
    </div>
  );
};
