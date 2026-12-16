/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, FileText, RotateCcw } from 'lucide-react';
import { Polygon } from '../../engine/mathEngine';
import { InteractiveCoordinateGrid } from '../math/InteractiveCoordinateGrid';
import { useCelebration } from '../common/CelebrationContext';

const paperObject: Polygon = [
  { x: 2, y: 1 },
  { x: 5, y: 1 },
  { x: 5, y: 3 },
  { x: 4, y: 3 },
];

const paperImage: Polygon = [
  { x: 1, y: 2 },
  { x: 1, y: 5 },
  { x: 3, y: 5 },
  { x: 3, y: 4 },
];

type QuestionPart = 'describe' | 'translate';

export const PastPapersPage: React.FC = () => {
  const { celebrate } = useCelebration();
  const [questionPart, setQuestionPart] = useState<QuestionPart>('describe');
  const [objectPolygon, setObjectPolygon] = useState<Polygon>(paperObject);
  const [selectedDescription, setSelectedDescription] = useState('');
  const [vectorX, setVectorX] = useState('');
  const [vectorY, setVectorY] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'try-again' | null>(null);

  const hasVector =
    vectorX.trim() !== '' &&
    vectorY.trim() !== '' &&
    Number.isFinite(Number(vectorX)) &&
    Number.isFinite(Number(vectorY));
  const translatedImage = hasVector
    ? objectPolygon.map(point => ({
        x: point.x + Number(vectorX),
        y: point.y + Number(vectorY),
      }))
    : undefined;

  const checkAnswer = () => {
    const correct = questionPart === 'describe'
      ? selectedDescription === 'reflection-y=x'
      : hasVector && Number(vectorX) === -1 && Number(vectorY) === 6;
    setFeedback(correct ? 'correct' : 'try-again');
    if (correct) celebrate();
  };

  const changePart = (part: QuestionPart) => {
    setQuestionPart(part);
    setFeedback(null);
  };

  const resetQuestion = () => {
    setObjectPolygon(paperObject);
    setSelectedDescription('');
    setVectorX('');
    setVectorY('');
    setFeedback(null);
  };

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
            Try a real transformations question with a graph you can zoom, explore and use to check your work.
          </p>
        </div>
        <button
          type="button"
          onClick={resetQuestion}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-4 py-2.5 text-xs font-bold text-[var(--text)] hover:border-[var(--primary)]"
        >
          <RotateCcw className="h-4 w-4" />
          Reset question
        </button>
      </header>

      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xs sm:p-7">
        <div className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-[var(--primary)]">CSEC Mathematics · May/June 2024</p>
            <h2 className="mt-1 text-lg font-black sm:text-xl">Paper 02 · Question 3(c)</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">Two short parts about shapes T, Q and M.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="https://kerwinspringer.com/papers/csec-math/paper2-raw/CSEC-Maths-Paper-2-May-June-2024.pdf"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-3 py-2 text-xs font-bold hover:border-[var(--primary)]"
            >
              Open the paper <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://www.cxc.org/wp-content/uploads/2018/11/01RPT2024CSECMayJuneMathematicsSubjectReportv1.pdf"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-3 py-2 text-xs font-bold hover:border-[var(--primary)]"
            >
              CXC report <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Choose a question part">
          <button
            type="button"
            role="tab"
            aria-selected={questionPart === 'describe'}
            onClick={() => changePart('describe')}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
              questionPart === 'describe'
                ? 'bg-[var(--primary)] text-white'
                : 'border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)]'
            }`}
          >
            Part (i): Describe the move
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={questionPart === 'translate'}
            onClick={() => changePart('translate')}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
              questionPart === 'translate'
                ? 'bg-[var(--primary)] text-white'
                : 'border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)]'
            }`}
          >
            Part (ii): Draw the image
          </button>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-5">
            {questionPart === 'describe' ? (
              <>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                  <p className="text-sm font-semibold leading-relaxed">
                    Shape Q is the image of shape T after one move. Choose the move and its mirror line.
                  </p>
                  <label htmlFor="paper-reflection-answer" className="mt-4 block text-xs font-bold text-[var(--muted)]">
                    The move is:
                  </label>
                  <select
                    id="paper-reflection-answer"
                    value={selectedDescription}
                    onChange={event => {
                      setSelectedDescription(event.target.value);
                      setFeedback(null);
                    }}
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)]"
                  >
                    <option value="">Choose an answer…</option>
                    <option value="reflection-y=x">a reflection in the line y = x</option>
                    <option value="reflection-y=-x">a reflection in the line y = −x</option>
                    <option value="translation">a translation</option>
                    <option value="rotation">a rotation about the origin</option>
                  </select>
                </div>
                <p className="rounded-xl border border-[var(--primary)]/20 bg-[var(--primary)]/5 p-3 text-xs leading-relaxed">
                  <strong>Hint:</strong> Check how the x- and y-coordinates switch places.
                </p>
              </>
            ) : (
              <>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                  <p className="text-sm font-semibold leading-relaxed">
                    The paper asks you to move shape T by the vector shown below and label the image M. Enter the vector to see the new shape on the graph.
                  </p>
                  <div className="mt-4">
                    <span className="mb-2 block text-xs font-bold text-[var(--muted)]">Translation vector</span>
                    <div className="inline-flex items-center gap-2" role="group" aria-label="Translation vector">
                      <span aria-hidden="true" className="text-4xl leading-none text-[var(--muted)]">[</span>
                      <div className="flex flex-col gap-1">
                        <label className="sr-only" htmlFor="paper-vector-x">Top number: horizontal x movement</label>
                        <input
                          id="paper-vector-x"
                          type="text"
                          inputMode="numeric"
                          value={vectorX}
                          onChange={event => { setVectorX(event.target.value); setFeedback(null); }}
                          aria-label="Top number: horizontal movement"
                          className="w-20 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-center font-mono font-bold"
                        />
                        <span aria-hidden="true" className="border-t border-[var(--muted)] opacity-60" />
                        <label className="sr-only" htmlFor="paper-vector-y">Bottom number: vertical y movement</label>
                        <input
                          id="paper-vector-y"
                          type="text"
                          inputMode="numeric"
                          value={vectorY}
                          onChange={event => { setVectorY(event.target.value); setFeedback(null); }}
                          aria-label="Bottom number: vertical movement"
                          className="w-20 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-center font-mono font-bold"
                        />
                      </div>
                      <span aria-hidden="true" className="text-4xl leading-none text-[var(--muted)]">]</span>
                    </div>
                    <p className="mt-2 text-xs text-[var(--muted)]">Top number: left or right. Bottom number: down or up.</p>
                  </div>
                </div>
                <p className="rounded-xl border border-[var(--primary)]/20 bg-[var(--primary)]/5 p-3 text-xs leading-relaxed">
                  <strong>Graph tip:</strong> Drag a corner of shape T. The image M follows the same vector, so you can compare matching corners.
                </p>
              </>
            )}

            <button
              type="button"
              onClick={checkAnswer}
              className="w-full rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95"
            >
              Check my answer
            </button>

            {feedback && (
              <div className={`flex items-start gap-2 rounded-xl border p-3 text-sm font-semibold ${
                feedback === 'correct'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200'
              }`} role="status" aria-live="polite">
                {feedback === 'correct' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <span aria-hidden="true">💡</span>}
                <span>
                  {feedback === 'correct'
                    ? 'That’s right! Check the matching corners on the graph.'
                    : 'Not quite yet. Compare the shapes and try again.'}
                </span>
              </div>
            )}

            {questionPart === 'translate' && translatedImage && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-3">
                <p className="mb-2 text-xs font-bold text-[var(--muted)]">Image M coordinates</p>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono font-bold sm:grid-cols-4">
                  {translatedImage.map((point, index) => (
                    <span key={index} className="rounded-lg bg-[var(--surface)] px-2 py-2 text-center">
                      {String.fromCharCode(65 + index)} ({point.x}, {point.y})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-2 sm:p-4 lg:col-span-7">
            <InteractiveCoordinateGrid
              objectPolygon={objectPolygon}
              imagePolygon={questionPart === 'describe' ? paperImage : translatedImage}
              objectLabel="Shape T"
              imageLabel={questionPart === 'describe' ? 'Shape Q' : 'Image M'}
              mirrorLine={questionPart === 'describe' ? { type: 'diagonal', name: 'y = x' } : undefined}
              vector={questionPart === 'translate' && hasVector ? [Number(vectorX), Number(vectorY)] : undefined}
              showConstructionRays={false}
              interactive={questionPart === 'translate'}
              gridSnap={true}
              onObjectChange={setObjectPolygon}
              width={500}
              height={500}
              gridMin={0}
              gridMax={10}
            />
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <a
          href="https://www.cxc.org/specimen-papers/"
          target="_blank"
          rel="noreferrer"
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--primary)]"
        >
          <span className="text-xs font-black uppercase tracking-wider text-[var(--primary)]">CXC official resources</span>
          <h2 className="mt-1 text-base font-black">Specimen papers and exam information</h2>
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">Find CSEC Mathematics practice papers and information from CXC.</p>
        </a>
        <a
          href="https://www.csecmathtutor.com/past-papers.html"
          target="_blank"
          rel="noreferrer"
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--primary)]"
        >
          <span className="text-xs font-black uppercase tracking-wider text-[var(--primary)]">More practice</span>
          <h2 className="mt-1 text-base font-black">Browse CSEC Maths papers</h2>
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">Find papers by year and exam session, then use the graph activity above to explore the question.</p>
        </a>
      </section>
    </div>
  );
};
