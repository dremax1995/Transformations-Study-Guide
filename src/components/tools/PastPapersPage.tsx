/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, FileText, RotateCcw, Undo2 } from 'lucide-react';
import { Polygon, Point } from '../../engine/mathEngine';
import { InteractiveCoordinateGrid } from '../math/InteractiveCoordinateGrid';
import { useCelebration } from '../common/CelebrationContext';

type PaperId = 'may-2024' | 'jan-2016' | 'may-2010';
type PaperPart = 'describe' | 'draw';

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
];

const samePointSet = (actual: Polygon, expected: Polygon) =>
  actual.length === expected.length &&
  expected.every(point => actual.some(candidate => candidate.x === point.x && candidate.y === point.y));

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
  const [feedback, setFeedback] = useState<'correct' | 'try-again' | null>(null);

  const question = QUESTIONS.find(item => item.id === paperId) ?? QUESTIONS[0];
  const isDrawing = part === 'draw' && paperId !== 'may-2010';
  const imageName = isDrawing ? question.drawImageName : question.referenceName;
  const imageLabels = isDrawing ? question.drawVertexLabels : question.referenceVertexLabels;
  const graphImage = isDrawing ? answerPoints : question.referenceImage;

  const resetAnswers = () => {
    setAnswerChoice('');
    setAnswerPoints([]);
    setCentreX('');
    setCentreY('');
    setAngle('');
    setDirection('');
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
      if (current.length >= question.drawImage.length) return current;
      if (current.some(existing => existing.x === point.x && existing.y === point.y)) return current;
      return [...current, point];
    });
    setFeedback(null);
  };

  const checkAnswer = () => {
    let correct = false;
    if (paperId === 'may-2024' && part === 'describe') {
      correct = answerChoice === 'reflection-y=x';
    } else if (paperId === 'may-2024' && part === 'draw') {
      correct = samePointSet(answerPoints, question.drawImage);
    } else if (paperId === 'jan-2016' && part === 'describe') {
      correct = answerChoice === 'rotation-cw-origin';
    } else if (paperId === 'jan-2016' && part === 'draw') {
      correct = samePointSet(answerPoints, question.drawImage);
    } else if (paperId === 'may-2010') {
      correct = centreX.trim() !== '' && centreY.trim() !== '' &&
        Number(centreX) === 0 && Number(centreY) === 0 &&
        angle === '90' && direction === 'anticlockwise';
    }
    setFeedback(correct ? 'correct' : 'try-again');
    if (correct) celebrate();
  };

  const partButtons = paperId === 'may-2024'
    ? [{ id: 'describe' as const, label: 'Part (i): Describe' }, { id: 'draw' as const, label: 'Part (ii): Draw the image' }]
    : paperId === 'jan-2016'
      ? [{ id: 'describe' as const, label: 'Parts (i)–(iii): Identify' }, { id: 'draw' as const, label: 'Part (iv): Draw the reflection' }]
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
        <div className="grid gap-3 sm:grid-cols-3">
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

            {paperId === 'may-2024' && part === 'draw' && (
              <>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                  <p className="text-sm font-semibold leading-relaxed">
                    Translate shape T by the vector
                    <span aria-hidden="true" className="mx-1 text-2xl align-middle">[</span><span className="inline-flex flex-col align-middle text-center font-mono leading-none"><span>−1</span><span className="my-0.5 border-t border-current" /><span>6</span></span><span aria-hidden="true" className="mx-1 text-2xl align-middle">]</span>
                    and label the image M.
                  </p>
                  <p className="mt-3 text-xs text-[var(--muted)]">Plot each corner of M on the grid. Each point snaps to a grid intersection.</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAnswerPoints(points => points.slice(0, -1))} disabled={!answerPoints.length} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-3 py-2 text-xs font-bold disabled:opacity-40"><Undo2 className="h-3.5 w-3.5" />Undo point</button>
                  <button type="button" onClick={() => { setAnswerPoints([]); setFeedback(null); }} disabled={!answerPoints.length} className="rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-3 py-2 text-xs font-bold disabled:opacity-40">Clear drawing</button>
                </div>
                <p className="text-xs text-[var(--muted)]">Corners plotted: {answerPoints.length} of {question.drawImage.length}</p>
              </>
            )}

            {paperId === 'jan-2016' && part === 'describe' && (
              <>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                  <p className="text-sm font-semibold leading-relaxed">Describe fully the transformation that maps triangle ABC onto triangle A′B′C′.</p>
                  <label htmlFor="paper-2016-transform" className="mt-4 block text-xs font-bold text-[var(--muted)]">Choose the full description:</label>
                  <select id="paper-2016-transform" value={answerChoice} onChange={event => { setAnswerChoice(event.target.value); setFeedback(null); }} className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)]">
                    <option value="">Choose an answer…</option>
                    <option value="rotation-cw-origin">Rotation 90° clockwise about (0, 0)</option>
                    <option value="rotation-acw-origin">Rotation 90° anticlockwise about (0, 0)</option>
                    <option value="reflection">Reflection in the line y = x</option>
                    <option value="translation">Translation by a vector</option>
                  </select>
                </div>
                <p className="rounded-xl border border-[var(--primary)]/20 bg-[var(--primary)]/5 p-3 text-xs leading-relaxed">
                  Read one matching pair of corners, then check the centre and direction of the turn.
                </p>
              </>
            )}

            {paperId === 'jan-2016' && part === 'draw' && (
              <>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                  <p className="text-sm font-semibold leading-relaxed">Draw the line x = 1 and triangle A′′B′′C′′, the image of ABC after reflection in the line x = 1.</p>
                  <p className="mt-3 text-xs text-[var(--muted)]">Plot the three image corners yourself. Each point snaps to a grid intersection.</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAnswerPoints(points => points.slice(0, -1))} disabled={!answerPoints.length} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-3 py-2 text-xs font-bold disabled:opacity-40"><Undo2 className="h-3.5 w-3.5" />Undo point</button>
                  <button type="button" onClick={() => { setAnswerPoints([]); setFeedback(null); }} disabled={!answerPoints.length} className="rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-3 py-2 text-xs font-bold disabled:opacity-40">Clear drawing</button>
                </div>
                <p className="text-xs text-[var(--muted)]">Corners plotted: {answerPoints.length} of {question.drawImage.length}</p>
              </>
            )}

            {paperId === 'may-2010' && (
              <>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                  <p className="text-sm font-semibold leading-relaxed">Describe the rotation fully by giving its centre, angle and direction.</p>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <label className="text-xs font-bold text-[var(--muted)]">Centre x
                      <input type="number" value={centreX} onChange={event => { setCentreX(event.target.value); setFeedback(null); }} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]" />
                    </label>
                    <label className="text-xs font-bold text-[var(--muted)]">Centre y
                      <input type="number" value={centreY} onChange={event => { setCentreY(event.target.value); setFeedback(null); }} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]" />
                    </label>
                  </div>
                  <label htmlFor="paper-2010-angle" className="mt-3 block text-xs font-bold text-[var(--muted)]">Angle</label>
                  <select id="paper-2010-angle" value={angle} onChange={event => { setAngle(event.target.value); setFeedback(null); }} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]">
                    <option value="">Choose an angle…</option>
                    <option value="90">90°</option>
                    <option value="180">180°</option>
                    <option value="270">270°</option>
                  </select>
                  <label htmlFor="paper-2010-direction" className="mt-3 block text-xs font-bold text-[var(--muted)]">Direction</label>
                  <select id="paper-2010-direction" value={direction} onChange={event => { setDirection(event.target.value); setFeedback(null); }} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]">
                    <option value="">Choose a direction…</option>
                    <option value="clockwise">Clockwise</option>
                    <option value="anticlockwise">Anticlockwise</option>
                  </select>
                </div>
                <p className="rounded-xl border border-[var(--primary)]/20 bg-[var(--primary)]/5 p-3 text-xs leading-relaxed">Use the graph to find a centre that stays the same distance from matching corners.</p>
              </>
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
              objectPolygon={question.object}
              imagePolygon={graphImage}
              objectLabel={question.objectName}
              imageLabel={imageName}
              objectVertexLabels={question.objectVertexLabels}
              imageVertexLabels={imageLabels}
              showImageCoordinates={!isDrawing}
              mirrorLine={paperId === 'may-2024' && part === 'describe' ? { type: 'diagonal', name: 'y = x' } : paperId === 'jan-2016' && part === 'draw' ? { type: 'vertical', value: 1, name: 'x = 1' } : undefined}
              onPlotPoint={isDrawing ? addPlotPoint : undefined}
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
        <h2 className="text-sm font-black">More questions from your collection</h2>
        <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">This page will grow from the papers you provided. The original PDFs remain outside the app, so students see the practice activities but cannot open or download your copies.</p>
      </section>
    </div>
  );
};
