/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Layers, ArrowRight, RefreshCw, GitCompare, Sparkles, 
  HelpCircle, CheckCircle2, AlertTriangle, Sliders, RotateCcw,
  Move, FlipHorizontal, RotateCw, Maximize
} from 'lucide-react';
import { InteractiveCoordinateGrid } from '../math/InteractiveCoordinateGrid';
import { MathText } from '../math/MathText';
import { 
  Polygon, TransformationStep, applyPipeline, 
  applyTransformation, polygonSideLengths, Point 
} from '../../engine/mathEngine';

type TransformCategory = 'translate' | 'reflect' | 'rotate' | 'enlarge';

export const CombinedTransformations: React.FC = () => {
  // Base polygon: Default triangle
  const [objectPoly, setObjectPoly] = useState<Polygon>([
    { x: 1, y: 1 },
    { x: 3, y: 1 },
    { x: 1, y: 3 },
  ]);

  // Mode: 'sequence' (single detailed chain) vs 'compare' (side-by-side order commutativity)
  const [mode, setMode] = useState<'sequence' | 'compare'>('sequence');

  // Step 1 parameters
  const [type1, setType1] = useState<TransformCategory>('translate');
  const [vec1, setVec1] = useState<[number, number]>([2, 1]);
  const [ref1, setRef1] = useState<'x-axis' | 'y-axis' | 'y=x' | 'y=-x' | 'horizontal' | 'vertical'>('y-axis');
  const [refVal1, setRefVal1] = useState<number>(0);
  const [rotAngle1, setRotAngle1] = useState<number>(90);
  const [rotCentre1, setRotCentre1] = useState<Point>({ x: 0, y: 0 });
  const [enlK1, setEnlK1] = useState<number>(2);
  const [enlCentre1, setEnlCentre1] = useState<Point>({ x: 0, y: 0 });

  // Step 2 parameters
  const [type2, setType2] = useState<TransformCategory>('reflect');
  const [vec2, setVec2] = useState<[number, number]>([-1, 3]);
  const [ref2, setRef2] = useState<'x-axis' | 'y-axis' | 'y=x' | 'y=-x' | 'horizontal' | 'vertical'>('x-axis');
  const [refVal2, setRefVal2] = useState<number>(0);
  const [rotAngle2, setRotAngle2] = useState<number>(180);
  const [rotCentre2, setRotCentre2] = useState<Point>({ x: 0, y: 0 });
  const [enlK2, setEnlK2] = useState<number>(1.5);
  const [enlCentre2, setEnlCentre2] = useState<Point>({ x: 0, y: 0 });

  // Build transformation steps
  const buildStep = (
    type: TransformCategory,
    vec: [number, number],
    ref: string,
    refVal: number,
    angle: number,
    rotC: Point,
    k: number,
    enlC: Point
  ): TransformationStep => {
    switch (type) {
      case 'translate':
        return { type: 'translate', vector: vec };
      case 'reflect':
        if (ref === 'horizontal') return { type: 'reflect', axis: { type: 'horizontal', y: refVal } };
        if (ref === 'vertical') return { type: 'reflect', axis: { type: 'vertical', x: refVal } };
        return { type: 'reflect', axis: ref as any };
      case 'rotate':
        return { type: 'rotate', angle, centre: rotC };
      case 'enlarge':
        return { type: 'enlarge', scaleFactor: k, centre: enlC };
    }
  };

  const step1 = buildStep(type1, vec1, ref1, refVal1, rotAngle1, rotCentre1, enlK1, enlCentre1);
  const step2 = buildStep(type2, vec2, ref2, refVal2, rotAngle2, rotCentre2, enlK2, enlCentre2);

  // Sequence A: Object -> Step 1 -> Step 2
  const image1 = applyTransformation(objectPoly, step1);
  const finalImageA = applyTransformation(image1, step2);

  // Sequence B (Reversed order): Object -> Step 2 -> Step 1
  const image2B = applyTransformation(objectPoly, step2);
  const finalImageB = applyTransformation(image2B, step1);

  // Check commutativity: does finalImageA == finalImageB?
  const isCommutative = finalImageA.every((ptA, i) => {
    const ptB = finalImageB[i];
    return ptB && Math.abs(ptA.x - ptB.x) < 0.001 && Math.abs(ptA.y - ptB.y) < 0.001;
  });

  const getStepDescription = (step: TransformationStep): string => {
    switch (step.type) {
      case 'translate':
        return `Translation by \\begin{pmatrix} ${step.vector[0]} \\\\ ${step.vector[1]} \\end{pmatrix}`;
      case 'reflect':
        if (typeof step.axis === 'string') {
          return `Reflection in ${step.axis}`;
        }
        if (step.axis.type === 'horizontal') {
          return `Reflection in line y = ${step.axis.y}`;
        }
        if (step.axis.type === 'vertical') {
          return `Reflection in line x = ${step.axis.x}`;
        }
        return 'Reflection in line';
      case 'rotate':
        return `Rotation of ${step.angle}^\\circ about (${step.centre.x}, ${step.centre.y})`;
      case 'enlarge':
        return `Enlargement (k = ${step.scaleFactor}) about (${step.centre.x}, ${step.centre.y})`;
    }
  };

  const applyPreset = (presetKey: string) => {
    if (presetKey === 'trans_ref') {
      setType1('translate'); setVec1([3, 1]);
      setType2('reflect'); setRef2('x-axis');
    } else if (presetKey === 'ref_diag') {
      setType1('reflect'); setRef1('y=x');
      setType2('reflect'); setRef2('y=-x');
    } else if (presetKey === 'rot_trans') {
      setType1('rotate'); setRotAngle1(90); setRotCentre1({ x: 0, y: 0 });
      setType2('translate'); setVec2([-2, 2]);
    } else if (presetKey === 'two_trans') {
      setType1('translate'); setVec1([2, 3]);
      setType2('translate'); setVec2([1, -4]);
    }
  };

  const handleReset = () => {
    setObjectPoly([
      { x: 1, y: 1 },
      { x: 3, y: 1 },
      { x: 1, y: 3 },
    ]);
    setType1('translate'); setVec1([2, 1]);
    setType2('reflect'); setRef2('x-axis');
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-24">
      {/* 1. Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--primary)]/10 text-[var(--primary)] uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>CSEC Successive Transformations</span>
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] bg-clip-text text-transparent">
            Combined Transformations Studio
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium leading-relaxed">
            Investigate chains of two transformations: Object → First Image (P') → Final Image (P''). Study commutativity and understand why order matters in CSEC examinations.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center p-1.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] self-stretch sm:self-auto">
          <button
            onClick={() => setMode('sequence')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              mode === 'sequence'
                ? 'bg-[var(--primary)] text-white shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            Sequence View (T₁ → T₂)
          </button>
          <button
            onClick={() => setMode('compare')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              mode === 'compare'
                ? 'bg-[var(--primary)] text-white shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>Order Commutativity</span>
          </button>
        </div>
      </div>

      {/* 2. Presets & Actions Toolbar */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider mr-1">
            Exam Presets:
          </span>
          {[
            { id: 'trans_ref', label: 'Translation + Reflection' },
            { id: 'two_trans', label: 'Two Translations (Commutes)' },
            { id: 'rot_trans', label: 'Rotation + Translation' },
            { id: 'ref_diag', label: 'Reflections in Diagonals' },
          ].map(p => (
            <button
              key={p.id}
              onClick={() => applyPreset(p.id)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--surface-hover)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text)] transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleReset}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-hover)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Shapes</span>
        </button>
      </div>

      {/* 3. Sequence Visual Flow Card */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Object Stage */}
          <div className="flex items-center space-x-3 w-full md:w-auto p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/20">
            <span className="w-3 h-3 rounded-full bg-blue-500 shrink-0" />
            <div>
              <span className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-400 block">Original Object</span>
              <span className="text-xs font-bold text-[var(--text)]">Figure P</span>
            </div>
          </div>

          {/* Transformation 1 Indicator */}
          <div className="flex flex-col items-center justify-center text-center px-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-[var(--primary)] mb-1">
              Step 1 (T₁)
            </span>
            <div className="flex items-center space-x-1 text-xs font-bold text-[var(--text)]">
              <MathText math={getStepDescription(step1)} />
              <ArrowRight className="w-4 h-4 text-[var(--primary)]" />
            </div>
          </div>

          {/* Intermediate Stage */}
          <div className="flex items-center space-x-3 w-full md:w-auto p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
            <div>
              <span className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 block">Intermediate Image</span>
              <span className="text-xs font-bold text-[var(--text)]">Figure P'</span>
            </div>
          </div>

          {/* Transformation 2 Indicator */}
          <div className="flex flex-col items-center justify-center text-center px-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-rose-500 mb-1">
              Step 2 (T₂)
            </span>
            <div className="flex items-center space-x-1 text-xs font-bold text-[var(--text)]">
              <MathText math={getStepDescription(step2)} />
              <ArrowRight className="w-4 h-4 text-rose-500" />
            </div>
          </div>

          {/* Final Stage */}
          <div className="flex items-center space-x-3 w-full md:w-auto p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20">
            <span className="w-3 h-3 rounded-full bg-rose-500 shrink-0" />
            <div>
              <span className="text-[10px] font-black uppercase text-rose-600 dark:text-rose-400 block">Final Image</span>
              <span className="text-xs font-bold text-[var(--text)]">Figure P''</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Main Body: Single Sequence View OR Side-by-Side Commutativity Compare */}
      {mode === 'sequence' ? (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Coordinate Workspace (65% width) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col items-center">
              <InteractiveCoordinateGrid
                objectPolygon={objectPoly}
                imagePolygon={finalImageA}
                objectLabel="Object P"
                imageLabel="Final Image P''"
                interactive={true}
                onObjectChange={setObjectPoly}
                width={560}
                height={540}
              />
            </div>

            {/* Complete Three-Stage Coordinate Mapping Table */}
            <div className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
              <div className="flex items-center justify-between mb-3 border-b border-[var(--border)] pb-2.5">
                <span className="text-xs font-black uppercase tracking-wider text-[var(--primary)]">
                  Three-Stage Coordinate Mapping
                </span>
                <span className="text-xs font-mono text-[var(--muted)]">
                  P → P' → P''
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {objectPoly.map((pt, i) => {
                  const p1 = image1[i];
                  const p2 = finalImageA[i];
                  const label = String.fromCharCode(65 + i);

                  return (
                    <div key={i} className="p-3 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-1.5">
                      <div className="flex items-center justify-between font-bold text-blue-600 dark:text-blue-400">
                        <span>Object {label}</span>
                        <span>({pt.x}, {pt.y})</span>
                      </div>
                      <div className="flex items-center justify-between font-bold text-emerald-600 dark:text-emerald-400">
                        <span>Image {label}'</span>
                        <span>({p1 ? `${p1.x}, ${p1.y}` : '-'})</span>
                      </div>
                      <div className="flex items-center justify-between font-bold text-rose-600 dark:text-rose-400 border-t border-[var(--border)] pt-1">
                        <span>Final {label}''</span>
                        <span>({p2 ? `${p2.x}, ${p2.y}` : '-'})</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Transformation Controls Panel (35% width) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Step 1 Control Card */}
            <div className="p-5 sm:p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wider text-[var(--primary)] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[var(--primary)] text-white flex items-center justify-center text-[10px]">1</span>
                  First Transformation (T₁)
                </h3>
              </div>

              {/* Type Selector */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'translate', label: 'Translate', icon: Move },
                  { id: 'reflect', label: 'Reflect', icon: FlipHorizontal },
                  { id: 'rotate', label: 'Rotate', icon: RotateCw },
                  { id: 'enlarge', label: 'Enlarge', icon: Maximize },
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setType1(t.id as any)}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center space-x-2 transition-all ${
                      type1 === t.id
                        ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-xs'
                        : 'bg-[var(--surface-hover)] border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]'
                    }`}
                  >
                    <t.icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>

              {/* Parameters for T1 */}
              {type1 === 'translate' && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--muted)]">Horizontal (x):</span>
                    <input
                      type="number"
                      value={vec1[0]}
                      onChange={e => setVec1([Number(e.target.value), vec1[1]])}
                      className="w-16 px-2 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] text-center text-xs font-bold"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--muted)]">Vertical (y):</span>
                    <input
                      type="number"
                      value={vec1[1]}
                      onChange={e => setVec1([vec1[0], Number(e.target.value)])}
                      className="w-16 px-2 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] text-center text-xs font-bold"
                    />
                  </div>
                </div>
              )}

              {type1 === 'reflect' && (
                <div className="space-y-2 pt-2">
                  <select
                    value={ref1}
                    onChange={e => setRef1(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] text-xs font-bold text-[var(--text)] outline-none"
                  >
                    <option value="y-axis">y-axis (x = 0)</option>
                    <option value="x-axis">x-axis (y = 0)</option>
                    <option value="y=x">Line y = x</option>
                    <option value="y=-x">Line y = -x</option>
                    <option value="vertical">Vertical line (x = a)</option>
                    <option value="horizontal">Horizontal line (y = b)</option>
                  </select>
                </div>
              )}

              {type1 === 'rotate' && (
                <div className="space-y-2 pt-2">
                  <select
                    value={rotAngle1}
                    onChange={e => setRotAngle1(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] text-xs font-bold text-[var(--text)] outline-none"
                  >
                    <option value={90}>90° Anticlockwise</option>
                    <option value={270}>90° Clockwise (270° ACW)</option>
                    <option value={180}>180° (Half turn)</option>
                  </select>
                </div>
              )}

              {type1 === 'enlarge' && (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--muted)]">Scale Factor k:</span>
                    <input
                      type="number"
                      step="0.5"
                      value={enlK1}
                      onChange={e => setEnlK1(Number(e.target.value))}
                      className="w-16 px-2 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] text-center text-xs font-bold"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Step 2 Control Card */}
            <div className="p-5 sm:p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wider text-rose-500 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center text-[10px]">2</span>
                  Second Transformation (T₂)
                </h3>
              </div>

              {/* Type Selector */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'translate', label: 'Translate', icon: Move },
                  { id: 'reflect', label: 'Reflect', icon: FlipHorizontal },
                  { id: 'rotate', label: 'Rotate', icon: RotateCw },
                  { id: 'enlarge', label: 'Enlarge', icon: Maximize },
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setType2(t.id as any)}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center space-x-2 transition-all ${
                      type2 === t.id
                        ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                        : 'bg-[var(--surface-hover)] border-[var(--border)] text-[var(--text)] hover:border-rose-500'
                    }`}
                  >
                    <t.icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>

              {/* Parameters for T2 */}
              {type2 === 'translate' && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--muted)]">Horizontal (x):</span>
                    <input
                      type="number"
                      value={vec2[0]}
                      onChange={e => setVec2([Number(e.target.value), vec2[1]])}
                      className="w-16 px-2 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] text-center text-xs font-bold"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--muted)]">Vertical (y):</span>
                    <input
                      type="number"
                      value={vec2[1]}
                      onChange={e => setVec2([vec2[0], Number(e.target.value)])}
                      className="w-16 px-2 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] text-center text-xs font-bold"
                    />
                  </div>
                </div>
              )}

              {type2 === 'reflect' && (
                <div className="space-y-2 pt-2">
                  <select
                    value={ref2}
                    onChange={e => setRef2(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] text-xs font-bold text-[var(--text)] outline-none"
                  >
                    <option value="x-axis">x-axis (y = 0)</option>
                    <option value="y-axis">y-axis (x = 0)</option>
                    <option value="y=x">Line y = x</option>
                    <option value="y=-x">Line y = -x</option>
                    <option value="vertical">Vertical line (x = a)</option>
                    <option value="horizontal">Horizontal line (y = b)</option>
                  </select>
                </div>
              )}

              {type2 === 'rotate' && (
                <div className="space-y-2 pt-2">
                  <select
                    value={rotAngle2}
                    onChange={e => setRotAngle2(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] text-xs font-bold text-[var(--text)] outline-none"
                  >
                    <option value={180}>180° (Half turn)</option>
                    <option value={90}>90° Anticlockwise</option>
                    <option value={270}>90° Clockwise (270° ACW)</option>
                  </select>
                </div>
              )}

              {type2 === 'enlarge' && (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--muted)]">Scale Factor k:</span>
                    <input
                      type="number"
                      step="0.5"
                      value={enlK2}
                      onChange={e => setEnlK2(Number(e.target.value))}
                      className="w-16 px-2 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] text-center text-xs font-bold"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Side-by-Side Commutativity Order Investigation */
        <div className="space-y-6">
          {/* Commutativity Verdict Banner */}
          <div className={`p-6 rounded-3xl border flex items-center space-x-4 ${
            isCommutative
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-100'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-100'
          }`}>
            {isCommutative ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-500 shrink-0" />
            ) : (
              <AlertTriangle className="w-8 h-8 text-amber-500 shrink-0" />
            )}
            <div>
              <h3 className="font-black text-base">
                {isCommutative ? 'Same final image in either order for this object' : 'Different final images for this object'}
              </h3>
              <p className="text-xs mt-1 leading-relaxed opacity-90">
                {isCommutative
                  ? 'For this object, applying T₁ then T₂ gives the same final coordinates as applying T₂ then T₁. This comparison alone does not show that the transformations commute for every possible object.'
                  : 'The final images differ for this object when the order is reversed. In CSEC examination questions, always apply transformations in the exact sequence requested.'}
              </p>
            </div>
          </div>

          {/* Two Side-by-Side Comparison Panels */}
          <div className="grid md:grid-cols-2 gap-8 items-start">
            {/* Panel 1: T1 then T2 */}
            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <div>
                  <span className="text-[10px] font-black uppercase text-[var(--primary)] block">Order A</span>
                  <h3 className="font-black text-base text-[var(--text)]">T₁ followed by T₂</h3>
                </div>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-[var(--surface-hover)]">
                  P → P' → P''
                </span>
              </div>

              <div className="flex justify-center">
                <InteractiveCoordinateGrid
                  objectPolygon={objectPoly}
                  imagePolygon={finalImageA}
                  objectLabel="Object P"
                  imageLabel="Final P''"
                  width={380}
                  height={360}
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-xs font-mono space-y-1">
                <span className="text-[10px] font-bold uppercase text-[var(--muted)] block">Final Vertices (P'')</span>
                <div className="flex flex-wrap gap-2">
                  {finalImageA.map((p, i) => (
                    <span key={i} className="font-bold text-rose-600 dark:text-rose-400">
                      {String.fromCharCode(65 + i)}''({p.x}, {p.y})
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Panel 2: T2 then T1 */}
            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <div>
                  <span className="text-[10px] font-black uppercase text-amber-500 block">Order B</span>
                  <h3 className="font-black text-base text-[var(--text)]">T₂ followed by T₁</h3>
                </div>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-[var(--surface-hover)]">
                  P → Q' → Q''
                </span>
              </div>

              <div className="flex justify-center">
                <InteractiveCoordinateGrid
                  objectPolygon={objectPoly}
                  imagePolygon={finalImageB}
                  objectLabel="Object P"
                  imageLabel="Final Q''"
                  width={380}
                  height={360}
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-xs font-mono space-y-1">
                <span className="text-[10px] font-bold uppercase text-[var(--muted)] block">Final Vertices (Q'')</span>
                <div className="flex flex-wrap gap-2">
                  {finalImageB.map((p, i) => (
                    <span key={i} className="font-bold text-amber-600 dark:text-amber-400">
                      {String.fromCharCode(65 + i)}''({p.x}, {p.y})
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
