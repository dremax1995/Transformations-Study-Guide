/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { InteractiveCoordinateGrid } from '../math/InteractiveCoordinateGrid';
import { MathText } from '../math/MathText';
import { useCelebration } from '../common/CelebrationContext';
import { CheckCircle2, AlertCircle, RefreshCw, Send, FileText, HelpCircle } from 'lucide-react';

const shapeLabelChoices = ['ABC', 'PQR', 'XYZ', 'KLM', 'NOP', 'RST', 'UVW', 'DEF'];

export const DescribeFullyBuilder: React.FC = () => {
  const { celebrate } = useCelebration();
  // Challenge problems covering all four transformations (including items merged from Transformation Identification)
  const challenges = [
    {
      id: 1,
      type: 'translation',
      objectName: 'ABC', imageName: 'PQR', objectVertexLabels: ['A', 'B', 'C'], imageVertexLabels: ['P', 'Q', 'R'],
      title: 'Challenge 1: Positive Translation',
      description: 'Use the graph to name the object and image, then describe the move.',
      object: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }],
      image: [{ x: 4, y: 3 }, { x: 6, y: 3 }, { x: 4, y: 5 }],
      hint: 'Compare A(1, 1) to P(4, 3): calculate change in x and change in y.',
      rubric: 'Name the object and image, state translation, and give the column vector.',
      correctAnswer: { type: 'translation', vectorX: 3, vectorY: 2 },
    },
    {
      id: 2,
      type: 'translation',
      objectName: 'ABC', imageName: 'PQR', objectVertexLabels: ['A', 'B', 'C'], imageVertexLabels: ['P', 'Q', 'R'],
      title: 'Challenge 2: Negative Horizontal Translation',
      description: 'Use the graph to name the object and image, then describe the move.',
      object: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 1, y: 4 }],
      image: [{ x: -3, y: 3 }, { x: 0, y: 3 }, { x: -3, y: 6 }],
      hint: 'Look at A(1, 1) moving to P(-3, 3). Moving left gives a negative top number.',
      rubric: 'Name the object and image, state translation, and write the signed column vector.',
      correctAnswer: { type: 'translation', vectorX: -4, vectorY: 2 },
    },
    {
      id: 3,
      type: 'reflection',
      objectName: 'KLM', imageName: 'NOP', objectVertexLabels: ['K', 'L', 'M'], imageVertexLabels: ['N', 'O', 'P'],
      title: 'Challenge 3: Reflection in an Axis',
      description: 'Use the graph to name the object and image, then describe the move.',
      object: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 1, y: 3 }],
      image: [{ x: -1, y: 1 }, { x: -4, y: 1 }, { x: -1, y: 3 }],
      hint: 'Every y-coordinate stays the same while every x-coordinate changes sign.',
      rubric: 'Name the object and image, state reflection, and identify the mirror line.',
      correctAnswer: { type: 'reflection', axis: 'y-axis' },
    },
    {
      id: 4,
      type: 'reflection',
      objectName: 'RST', imageName: 'UVW', objectVertexLabels: ['R', 'S', 'T'], imageVertexLabels: ['U', 'V', 'W'],
      title: 'Challenge 4: Reflection in a Horizontal Line',
      description: 'Use the graph to name the object and image, then describe the move.',
      object: [{ x: -2, y: 3 }, { x: 2, y: 3 }, { x: 0, y: 5 }],
      image: [{ x: -2, y: -1 }, { x: 2, y: -1 }, { x: 0, y: -3 }],
      hint: 'Points at y = 3 map to y = -1. Find the midpoint between 3 and -1.',
      rubric: 'Name the object and image, state reflection, and write the exact equation y = 1.',
      correctAnswer: { type: 'reflection', axis: 'y=1' },
    },
    {
      id: 5,
      type: 'reflection',
      objectName: 'DEF', imageName: 'XYZ', objectVertexLabels: ['D', 'E', 'F'], imageVertexLabels: ['X', 'Y', 'Z'],
      title: 'Challenge 5: Reflection in a Diagonal Line',
      description: 'Use the graph to name the object and image, then describe the move.',
      object: [{ x: 1, y: 3 }, { x: 4, y: 2 }, { x: 2, y: 5 }],
      image: [{ x: 3, y: 1 }, { x: 2, y: 4 }, { x: 5, y: 2 }],
      hint: 'Notice how each (x, y) swaps places to become (y, x).',
      rubric: 'Name the object and image, state reflection, and give the diagonal mirror line y = x.',
      correctAnswer: { type: 'reflection', axis: 'y=x' },
    },
    {
      id: 6,
      type: 'rotation',
      objectName: 'RST', imageName: 'UVW', objectVertexLabels: ['R', 'S', 'T'], imageVertexLabels: ['U', 'V', 'W'],
      title: 'Challenge 6: Quarter-Turn Rotation',
      description: 'Use the graph to name the object and image, then describe the move.',
      object: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }],
      image: [{ x: -1, y: 1 }, { x: -1, y: 3 }, { x: -3, y: 1 }],
      hint: 'Check R(1, 1) to U(-1, 1) and S(3, 1) to V(-1, 3): (x, y) becomes (-y, x).',
      rubric: 'Name the object and image, state rotation, centre, angle, and direction.',
      correctAnswer: { type: 'rotation', angle: '90', dir: 'anticlockwise', centreX: 0, centreY: 0 },
    },
    {
      id: 7,
      type: 'rotation',
      objectName: 'KLM', imageName: 'ABC', objectVertexLabels: ['K', 'L', 'M'], imageVertexLabels: ['A', 'B', 'C'],
      title: 'Challenge 7: Half-Turn (180° Rotation)',
      description: 'Use the graph to name the object and image, then describe the move.',
      object: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 2, y: 3 }],
      image: [{ x: -1, y: -1 }, { x: -3, y: -1 }, { x: -2, y: -3 }],
      hint: 'Every vertex (x, y) maps to (-x, -y). Direction does not change a 180° turn.',
      rubric: 'Name the object and image, state rotation of 180° and the centre (0, 0).',
      correctAnswer: { type: 'rotation', angle: '180', dir: 'any', centreX: 0, centreY: 0 },
    },
    {
      id: 8,
      type: 'enlargement',
      objectName: 'XYZ', imageName: 'DEF', objectVertexLabels: ['X', 'Y', 'Z'], imageVertexLabels: ['D', 'E', 'F'],
      title: 'Challenge 8: Enlargement',
      description: 'Use the graph to name the object and image, then describe the move.',
      object: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }],
      image: [{ x: 2, y: 2 }, { x: 6, y: 2 }, { x: 2, y: 6 }],
      hint: 'Compare base length 2 units to image base length 4 units, and follow rays back to (0, 0).',
      rubric: 'Name the object and image, state enlargement, centre (0, 0), and signed scale factor.',
      correctAnswer: { type: 'enlargement', scaleFactor: 2, centreX: 0, centreY: 0 },
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedObjectName, setSelectedObjectName] = useState('');
  const [selectedImageName, setSelectedImageName] = useState('');
  const [ansVecXDraft, setAnsVecXDraft] = useState('');
  const [ansVecYDraft, setAnsVecYDraft] = useState('');
  const [ansAxis, setAnsAxis] = useState<string>('');
  const [ansAngle, setAnsAngle] = useState<string>('');
  const [ansDir, setAnsDir] = useState<string>('');
  const [ansScaleFactor, setAnsScaleFactor] = useState<string>('');
  const [ansCentreX, setAnsCentreX] = useState('');
  const [ansCentreY, setAnsCentreY] = useState('');
  const [ansEnlargementCentreX, setAnsEnlargementCentreX] = useState('');
  const [ansEnlargementCentreY, setAnsEnlargementCentreY] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string; math?: string } | null>(null);

  const current = challenges[currentIndex];
  const labelsMatch = selectedObjectName === current.objectName && selectedImageName === current.imageName;

  const handleSubmit = () => {
    let isCorrect = false;
    let msg = '';
    let mathAnswer: string | undefined = undefined;
    const ans = current.correctAnswer;

    if (current.type === 'translation' && ans.vectorX !== undefined && ans.vectorY !== undefined) {
      if (labelsMatch && selectedType === 'translation' && ansVecXDraft.trim() !== '' && ansVecYDraft.trim() !== '' && Number(ansVecXDraft) === ans.vectorX && Number(ansVecYDraft) === ans.vectorY) {
        isCorrect = true;
        msg = `Complete description. ${current.objectName} maps to ${current.imageName} by translation vector:`;
        mathAnswer = `\\begin{pmatrix} ${ans.vectorX} \\\\ ${ans.vectorY} \\end{pmatrix}`;
      } else {
        msg = `Incomplete or incorrect. Horizontal shift is ${ans.vectorX} and vertical shift is ${ans.vectorY}.`;
      }
    } else if (current.type === 'reflection' && ans.axis) {
      if (labelsMatch && selectedType === 'reflection' && ansAxis === ans.axis) {
        isCorrect = true;
        msg = `Complete description. ${current.objectName} maps to ${current.imageName} by reflection in ${ans.axis === 'y=1' ? 'the line y = 1' : ans.axis === 'y=x' ? 'the line y = x' : `the ${ans.axis}`}.`;
      } else {
        msg = `Incorrect. Check the midpoint between matching vertices to find the mirror line (${ans.axis === 'y=1' ? 'y = 1' : ans.axis}).`;
      }
    } else if (current.type === 'rotation' && ans.angle) {
      const centreOk = ansCentreX.trim() !== '' && ansCentreY.trim() !== '' && Number(ansCentreX) === (ans.centreX ?? 0) && Number(ansCentreY) === (ans.centreY ?? 0);
      const dirOk = ans.dir === 'any' || ansDir === ans.dir;
      if (labelsMatch && selectedType === 'rotation' && ansAngle === ans.angle && dirOk && centreOk) {
        isCorrect = true;
        msg = ans.dir === 'any'
          ? `Complete description. Rotation of 180° about (${ans.centreX ?? 0}, ${ans.centreY ?? 0}).`
          : `Complete description. Rotation of ${ans.angle}° ${ans.dir} about (${ans.centreX ?? 0}, ${ans.centreY ?? 0}).`;
      } else {
        msg = `Incorrect. Verify the centre (${ans.centreX ?? 0}, ${ans.centreY ?? 0}), angle (${ans.angle}°)${ans.dir === 'any' ? '' : `, and direction (${ans.dir})`}.`;
      }
    } else if (current.type === 'enlargement' && ans.scaleFactor !== undefined) {
      const centreOk = ansEnlargementCentreX.trim() !== '' && ansEnlargementCentreY.trim() !== '' && Number(ansEnlargementCentreX) === (ans.centreX ?? 0) && Number(ansEnlargementCentreY) === (ans.centreY ?? 0);
      if (labelsMatch && selectedType === 'enlargement' && Number(ansScaleFactor) === ans.scaleFactor && centreOk) {
        isCorrect = true;
        msg = `Complete description. Enlargement with scale factor ${ans.scaleFactor} and centre (${ans.centreX ?? 0}, ${ans.centreY ?? 0}).`;
      } else {
        msg = `Incorrect. Compare matching side lengths for scale factor k = ${ans.scaleFactor} and centre (${ans.centreX ?? 0}, ${ans.centreY ?? 0}).`;
      }
    }

    if (!labelsMatch) msg = `Check that you named Object ${current.objectName} and Image ${current.imageName} correctly, then check the move again.`;

    setSubmitted(true);
    if (isCorrect) celebrate();
    setFeedback({ correct: isCorrect, message: msg, math: mathAnswer });
  };

  const handleNext = () => {
    setCurrentIndex((currentIndex + 1) % challenges.length);
    setSelectedObjectName('');
    setSelectedImageName('');
    setSelectedType('');
    setAnsVecXDraft('');
    setAnsVecYDraft('');
    setAnsAxis('');
    setAnsAngle('');
    setAnsDir('');
    setAnsScaleFactor('');
    setAnsCentreX('');
    setAnsCentreY('');
    setAnsEnlargementCentreX('');
    setAnsEnlargementCentreY('');
    setShowHint(false);
    setSubmitted(false);
    setFeedback(null);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-24 text-[var(--text)]">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-[var(--primary)] uppercase tracking-wider mb-1">
            <FileText className="w-4 h-4" />
            <span>Interactive Description Wizard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Describe Fully Builder</h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium">
            Name both shapes, then choose the move and add the details shown in the graph.
          </p>
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
          Challenge {currentIndex + 1} of {challenges.length}
        </span>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Interactive Grid */}
        <div className="order-2 p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex justify-center lg:order-1 lg:col-span-7">
          <InteractiveCoordinateGrid
            objectPolygon={current.object}
            imagePolygon={current.image}
            objectLabel={`Object ${current.objectName}`}
            imageLabel={`Image ${current.imageName}`}
            objectVertexLabels={current.objectVertexLabels}
            imageVertexLabels={current.imageVertexLabels}
            centrePoint={current.type === 'rotation' || current.type === 'enlargement' ? { x: 0, y: 0 } : undefined}
            centreLabel={current.type === 'rotation' ? 'Rotation centre' : 'Enlargement centre'}
            width={460}
            height={440}
          />
        </div>

        {/* Question & Answer Form */}
        <div className="order-1 p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-6 lg:order-2 lg:col-span-5">
          <div>
            <span className="text-xs font-black text-[var(--primary)] uppercase tracking-wider block">
              {current.title}
            </span>
            <p className="text-sm mt-1 font-bold text-[var(--text)]">{current.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold">
              <span>The object</span>
              <select value={selectedObjectName} disabled={submitted} onChange={e => setSelectedObjectName(e.target.value)} aria-label="Choose the object label" className="rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-2 py-1 text-[var(--text)]">
                <option value="">choose…</option>
                {shapeLabelChoices.map(label => <option key={label} value={label}>{label}</option>)}
              </select>
              <select
                value={selectedType}
                disabled={submitted}
                onChange={e => setSelectedType(e.target.value)}
                aria-label="Choose the transformation"
                className="max-w-full rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-2 py-1 text-[var(--text)]"
              >
                <option value="">choose the move…</option>
                <option value="translation">was translated to form</option>
                <option value="reflection">was reflected in a mirror line to form</option>
                <option value="rotation">was rotated to form</option>
                <option value="enlargement">was enlarged to form</option>
              </select>
              <span>the image</span>
              <select value={selectedImageName} disabled={submitted} onChange={e => setSelectedImageName(e.target.value)} aria-label="Choose the image label" className="rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-2 py-1 text-[var(--text)]">
                <option value="">choose…</option>
                {shapeLabelChoices.map(label => <option key={label} value={label}>{label}</option>)}
              </select>
              <span>.</span>
            </div>
            <div className="mt-3 rounded-xl border border-[var(--primary)]/20 bg-[var(--primary)]/5 p-3 text-xs text-[var(--text)]">
              <strong>Remember:</strong> {current.type === 'translation' ? 'Give the translation vector, with the x-move above the y-move.' : current.type === 'reflection' ? 'Name the mirror line.' : current.type === 'rotation' ? 'Give the centre, angle and direction.' : 'Give the centre and signed scale factor.'}
            </div>
          </div>

          <div className="space-y-4">
            {selectedType === 'translation' && (
              <div>
                <span className="mb-2 block text-xs font-semibold text-[var(--muted)]">Translation vector (x above y)</span>
                <div className="inline-flex items-center gap-2" role="group" aria-label="Translation vector">
                  <span aria-hidden="true" className="text-4xl leading-none text-[var(--muted)]">[</span>
                  <div className="flex flex-col gap-1">
                    <label className="sr-only" htmlFor="answer-vector-x">Top value: horizontal movement</label>
                    <input id="answer-vector-x" type="text" inputMode="decimal" disabled={submitted} value={ansVecXDraft} onChange={e => setAnsVecXDraft(e.target.value)} aria-label="Top value: horizontal movement" className="w-20 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-2 py-2 text-center font-mono font-bold text-[var(--text)]" />
                    <span aria-hidden="true" className="border-t border-[var(--muted)] opacity-60" />
                    <label className="sr-only" htmlFor="answer-vector-y">Bottom value: vertical movement</label>
                    <input id="answer-vector-y" type="text" inputMode="decimal" disabled={submitted} value={ansVecYDraft} onChange={e => setAnsVecYDraft(e.target.value)} aria-label="Bottom value: vertical movement" className="w-20 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-2 py-2 text-center font-mono font-bold text-[var(--text)]" />
                  </div>
                  <span aria-hidden="true" className="text-4xl leading-none text-[var(--muted)]">]</span>
                </div>
              </div>
            )}

            {selectedType === 'reflection' && (
              <div>
                <label className="text-xs text-[var(--muted)] font-semibold mb-1 block">Mirror line</label>
                <select
                  value={ansAxis}
                  disabled={submitted}
                  onChange={e => setAnsAxis(e.target.value)}
                  className="w-full p-2.5 rounded-xl text-xs font-bold border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)] outline-none"
                >
                  <option value="">Choose a mirror line…</option>
                  <option value="x-axis">x-axis (line y = 0)</option>
                  <option value="y-axis">y-axis (line x = 0)</option>
                  <option value="y=1">Horizontal line y = 1</option>
                  <option value="y=x">Line y = x</option>
                  <option value="y=-x">Line y = -x</option>
                </select>
              </div>
            )}

            {selectedType === 'rotation' && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-[var(--muted)] font-semibold mb-1 block">Centre of rotation (x, y)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" inputMode="decimal" disabled={submitted} value={ansCentreX} onChange={e => setAnsCentreX(e.target.value)} aria-label="Rotation centre x value" placeholder="x" className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-2.5 text-center font-bold text-[var(--text)]" />
                    <input type="text" inputMode="decimal" disabled={submitted} value={ansCentreY} onChange={e => setAnsCentreY(e.target.value)} aria-label="Rotation centre y value" placeholder="y" className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-2.5 text-center font-bold text-[var(--text)]" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-[var(--muted)] font-semibold mb-1 block">Angle</label>
                    <select value={ansAngle} disabled={submitted} onChange={e => setAnsAngle(e.target.value)} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-2.5 text-xs font-bold text-[var(--text)]">
                      <option value="">Choose an angle…</option>
                      <option value="90">90°</option>
                      <option value="180">180°</option>
                      <option value="270">270°</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-[var(--muted)] font-semibold mb-1 block">Direction</label>
                    <select value={ansDir} disabled={submitted} onChange={e => setAnsDir(e.target.value)} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-2.5 text-xs font-bold text-[var(--text)]">
                      <option value="">Choose a direction…</option>
                      <option value="anticlockwise">Anticlockwise</option>
                      <option value="clockwise">Clockwise</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {selectedType === 'enlargement' && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-[var(--muted)] font-semibold mb-1 block">Centre of enlargement (x, y)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" inputMode="decimal" disabled={submitted} value={ansEnlargementCentreX} onChange={e => setAnsEnlargementCentreX(e.target.value)} aria-label="Enlargement centre x value" placeholder="x" className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-2.5 text-center font-bold text-[var(--text)]" />
                    <input type="text" inputMode="decimal" disabled={submitted} value={ansEnlargementCentreY} onChange={e => setAnsEnlargementCentreY(e.target.value)} aria-label="Enlargement centre y value" placeholder="y" className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-2.5 text-center font-bold text-[var(--text)]" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-[var(--muted)] font-semibold mb-1 block">Scale factor (k)</label>
                  <input type="number" step="0.5" disabled={submitted} value={ansScaleFactor} onChange={e => setAnsScaleFactor(e.target.value)} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-2.5 text-center text-xs font-bold text-[var(--text)]" />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setShowHint(h => !h)}
                className="text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
              </button>
            </div>
            {showHint && current.hint && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-100 leading-relaxed">
                <strong className="block mb-0.5">Hint:</strong>
                {current.hint}
              </div>
            )}

            {!submitted ? (
              <button
                onClick={handleSubmit}
                className="w-full py-3 rounded-2xl font-bold text-xs bg-[var(--primary)] hover:opacity-95 text-white shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Submit Description</span>
              </button>
            ) : (
              <div className="space-y-4">
                <div className={`p-4 rounded-2xl text-xs font-medium space-y-1.5 ${
                  feedback?.correct 
                    ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border border-emerald-500/30' 
                    : 'bg-rose-500/15 text-rose-800 dark:text-rose-200 border border-rose-500/30'
                }`}>
                  <div className="flex items-center space-x-2 font-bold">
                    {feedback?.correct ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                    <span>{feedback?.message}</span>
                  </div>
                  {feedback?.math && (
                    <div className="pt-1 font-bold">
                      <MathText math={feedback.math} />
                    </div>
                  )}
                  {current.rubric && (
                    <p className="pt-1.5 mt-1.5 border-t border-current/15 text-[11px] opacity-90">
                      <strong>CSEC Checklist:</strong> {current.rubric}
                    </p>
                  )}
                </div>
                <button
                  onClick={handleNext}
                  className="w-full py-3 rounded-2xl font-bold text-xs bg-[var(--primary)] hover:opacity-95 text-white shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Next Challenge</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
