/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Layers, ArrowRight, GitCompare, Play, Pause, SkipBack, SkipForward,
  CheckCircle2, AlertTriangle, RotateCcw, Info,
  Move, FlipHorizontal, RotateCw, Maximize
} from 'lucide-react';
import { InteractiveCoordinateGrid } from '../math/InteractiveCoordinateGrid';
import { MathText } from '../math/MathText';
import { RichMathText } from '../math/RichMathText';
import { SignedNumberInput } from '../common/SignedNumberInput';
import {
  Polygon, TransformationStep,
  applyTransformation, Point,
  translatePolygon, reflectPolygon, rotatePolygon, enlargePolygon,
} from '../../engine/mathEngine';

type TransformCategory = 'translate' | 'reflect' | 'rotate' | 'enlarge';

function easeInOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

function interpolateStep(poly: Polygon, step: TransformationStep, rawT: number): Polygon {
  const t = easeInOutCubic(rawT);
  if (t <= 0) return poly;
  switch (step.type) {
    case 'translate':
      return translatePolygon(poly, [step.vector[0] * t, step.vector[1] * t]);
    case 'reflect': {
      const target = reflectPolygon(poly, step.axis);
      return poly.map((p, i) => ({
        x: p.x + ((target[i]?.x ?? p.x) - p.x) * t,
        y: p.y + ((target[i]?.y ?? p.y) - p.y) * t,
      }));
    }
    case 'rotate': {
      const visualAngle = step.angle === 270 ? -90 : step.angle;
      return rotatePolygon(poly, visualAngle * t, step.centre);
    }
    case 'enlarge':
      return enlargePolygon(poly, 1 + (step.scaleFactor - 1) * t, step.centre);
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    localStorage.getItem('csec_reduced_motion') === 'true' ||
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

function renderStepGuideSvg(
  step: TransformationStep,
  sourcePoly: Polygon,
  movingPoly: Polygon,
  helpers: {
    toScreenX: (x: number) => number;
    toScreenY: (y: number) => number;
    viewMinX: number;
    viewMaxX: number;
    viewMinY: number;
    viewMaxY: number;
  }
) {
  const { toScreenX, toScreenY, viewMinX, viewMaxX, viewMinY, viewMaxY } = helpers;

  if (step.type === 'reflect') {
    let lineEl: React.ReactNode = null;
    if (step.axis === 'x-axis') {
      lineEl = (
        <line
          x1={toScreenX(viewMinX)} y1={toScreenY(0)}
          x2={toScreenX(viewMaxX)} y2={toScreenY(0)}
          stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="6 4"
        />
      );
    } else if (step.axis === 'y-axis') {
      lineEl = (
        <line
          x1={toScreenX(0)} y1={toScreenY(viewMinY)}
          x2={toScreenX(0)} y2={toScreenY(viewMaxY)}
          stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="6 4"
        />
      );
    } else if (step.axis === 'y=x') {
      const lo = Math.max(viewMinX, viewMinY);
      const hi = Math.min(viewMaxX, viewMaxY);
      lineEl = (
        <line
          x1={toScreenX(lo)} y1={toScreenY(lo)}
          x2={toScreenX(hi)} y2={toScreenY(hi)}
          stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="6 4"
        />
      );
    } else if (step.axis === 'y=-x') {
      const lo = Math.max(viewMinX, -viewMaxY);
      const hi = Math.min(viewMaxX, -viewMinY);
      lineEl = (
        <line
          x1={toScreenX(lo)} y1={toScreenY(-lo)}
          x2={toScreenX(hi)} y2={toScreenY(-hi)}
          stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="6 4"
        />
      );
    } else if (typeof step.axis === 'object' && step.axis.type === 'horizontal') {
      lineEl = (
        <line
          x1={toScreenX(viewMinX)} y1={toScreenY(step.axis.y)}
          x2={toScreenX(viewMaxX)} y2={toScreenY(step.axis.y)}
          stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="6 4"
        />
      );
    } else if (typeof step.axis === 'object' && step.axis.type === 'vertical') {
      lineEl = (
        <line
          x1={toScreenX(step.axis.x)} y1={toScreenY(viewMinY)}
          x2={toScreenX(step.axis.x)} y2={toScreenY(viewMaxY)}
          stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="6 4"
        />
      );
    }

    return (
      <g className="pointer-events-none">
        {lineEl}
        {sourcePoly.map((p, idx) => {
          const mp = movingPoly[idx];
          if (!mp) return null;
          return (
            <line
              key={`ref-ray-${idx}`}
              x1={toScreenX(p.x)} y1={toScreenY(p.y)}
              x2={toScreenX(mp.x)} y2={toScreenY(mp.y)}
              stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="4 4"
            />
          );
        })}
      </g>
    );
  }

  if (step.type === 'rotate') {
    const cx = toScreenX(step.centre.x);
    const cy = toScreenY(step.centre.y);
    return (
      <g className="pointer-events-none">
        {movingPoly.map((mp, idx) => (
          <line
            key={`rot-spoke-${idx}`}
            x1={cx} y1={cy}
            x2={toScreenX(mp.x)} y2={toScreenY(mp.y)}
            stroke="#8b5cf6" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="4 4"
          />
        ))}
        <circle cx={cx} cy={cy} r="5.5" fill="#8b5cf6" stroke="#ffffff" strokeWidth="2" />
      </g>
    );
  }

  if (step.type === 'enlarge') {
    const cx = toScreenX(step.centre.x);
    const cy = toScreenY(step.centre.y);
    return (
      <g className="pointer-events-none">
        {movingPoly.map((mp, idx) => (
          <line
            key={`enl-ray-${idx}`}
            x1={cx} y1={cy}
            x2={toScreenX(mp.x)} y2={toScreenY(mp.y)}
            stroke="#8b5cf6" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="4 4"
          />
        ))}
        <circle cx={cx} cy={cy} r="5.5" fill="#8b5cf6" stroke="#ffffff" strokeWidth="2" />
      </g>
    );
  }

  // Translate: subtle dashed movement trails from source vertex to moving vertex
  return (
    <g className="pointer-events-none">
      {sourcePoly.map((p, idx) => {
        const mp = movingPoly[idx];
        if (!mp) return null;
        return (
          <line
            key={`tr-trail-${idx}`}
            x1={toScreenX(p.x)} y1={toScreenY(p.y)}
            x2={toScreenX(mp.x)} y2={toScreenY(mp.y)}
            stroke="#0ea5e9" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="4 4"
          />
        );
      })}
    </g>
  );
}

export const CombinedTransformations: React.FC = () => {
  // Base polygon: Default triangle
  const [objectPoly, setObjectPoly] = useState<Polygon>([
    { x: 1, y: 1 },
    { x: 3, y: 1 },
    { x: 1, y: 3 },
  ]);

  // Mode: 'sequence' (single detailed chain) vs 'compare' (side-by-side order commutativity)
  const [mode, setMode] = useState<'sequence' | 'compare'>('sequence');
  // Animated timeline: 0 = Object P, (0..1) = T1 motion, 1 = P', (1..2) = T2 motion, 2 = Final P''
  const [animProgress, setAnimProgress] = useState<number>(2);
  const [isPlaying, setIsPlaying] = useState(false);
  const animProgressRef = useRef<number>(2);
  const stageTransitionRafRef = useRef<number | null>(null);
  animProgressRef.current = animProgress;

  // Compare-mode timeline (simultaneously animates Order A and Order B from 0 -> 2)
  const [compareProgress, setCompareProgress] = useState<number>(2);
  const [isComparePlaying, setIsComparePlaying] = useState(false);

  const animStage: 0 | 1 | 2 = animProgress < 0.5 ? 0 : animProgress < 1.5 ? 1 : 2;

  const cancelStageTransition = () => {
    if (stageTransitionRafRef.current !== null) {
      cancelAnimationFrame(stageTransitionRafRef.current);
      stageTransitionRafRef.current = null;
    }
  };

  useEffect(() => {
    return () => cancelStageTransition();
  }, []);

  // Single unified RAF timeline for Sequence mode so T1 -> pause -> T2 auto-advances reliably
  useEffect(() => {
    if (!isPlaying) return;
    cancelStageTransition();

    if (prefersReducedMotion()) {
      setAnimProgress(2);
      setIsPlaying(false);
      return;
    }

    const leg1Ms = 1100;
    const pauseMs = 350;
    const leg2Ms = 1100;
    const totalMs = leg1Ms + pauseMs + leg2Ms;

    const current = animProgressRef.current;
    const startVal = current >= 1.999 || current < 0 ? 0 : current;
    const startOffsetMs =
      startVal < 1
        ? startVal * leg1Ms
        : leg1Ms + pauseMs + (startVal - 1) * leg2Ms;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = startOffsetMs + (now - startTime);
      if (elapsed < leg1Ms) {
        setAnimProgress(elapsed / leg1Ms);
        rafId = requestAnimationFrame(tick);
      } else if (elapsed < leg1Ms + pauseMs) {
        setAnimProgress(1);
        rafId = requestAnimationFrame(tick);
      } else if (elapsed < totalMs) {
        setAnimProgress(1 + (elapsed - leg1Ms - pauseMs) / leg2Ms);
        rafId = requestAnimationFrame(tick);
      } else {
        setAnimProgress(2);
        setIsPlaying(false);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  // Smooth RAF animation for Compare mode (0 -> 2)
  useEffect(() => {
    if (!isComparePlaying) return;
    if (prefersReducedMotion()) {
      setCompareProgress(2);
      setIsComparePlaying(false);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const pauseMs = 350;
    const legMs = 1050;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed <= legMs) {
        setCompareProgress(elapsed / legMs);
        rafId = requestAnimationFrame(tick);
      } else if (elapsed <= legMs + pauseMs) {
        setCompareProgress(1);
        rafId = requestAnimationFrame(tick);
      } else if (elapsed <= legMs * 2 + pauseMs) {
        setCompareProgress(1 + (elapsed - legMs - pauseMs) / legMs);
        rafId = requestAnimationFrame(tick);
      } else {
        setCompareProgress(2);
        setIsComparePlaying(false);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isComparePlaying]);

  const jumpToStage = (stage: 0 | 1 | 2) => {
    setIsPlaying(false);
    cancelStageTransition();

    const startVal = animProgressRef.current;
    if (prefersReducedMotion() || Math.abs(startVal - stage) < 1e-4) {
      setAnimProgress(stage);
      return;
    }

    const distance = stage - startVal;
    const duration = Math.max(420, Math.abs(distance) * 900);
    const startTime = performance.now();

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - startTime) / duration);
      setAnimProgress(startVal + distance * ratio);
      if (ratio < 1) {
        stageTransitionRafRef.current = requestAnimationFrame(tick);
      } else {
        setAnimProgress(stage);
        stageTransitionRafRef.current = null;
      }
    };

    stageTransitionRafRef.current = requestAnimationFrame(tick);
  };

  const handlePlayAnimation = () => {
    cancelStageTransition();
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (animProgressRef.current >= 1.999) {
      setAnimProgress(0);
      animProgressRef.current = 0;
    }
    setIsPlaying(true);
  };

  const handlePlayCompareAnimation = () => {
    if (isComparePlaying) {
      setIsComparePlaying(false);
      return;
    }
    setCompareProgress(0);
    setIsComparePlaying(true);
  };

  // Step 1 details
  const [type1, setType1] = useState<TransformCategory>('translate');
  const [vec1, setVec1] = useState<[number, number]>([2, 1]);
  const [ref1, setRef1] = useState<'x-axis' | 'y-axis' | 'y=x' | 'y=-x' | 'horizontal' | 'vertical'>('y-axis');
  const [refVal1, setRefVal1] = useState<number>(0);
  const [rotAngle1, setRotAngle1] = useState<number>(90);
  const [rotCentre1, setRotCentre1] = useState<Point>({ x: 0, y: 0 });
  const [enlK1, setEnlK1] = useState<number>(2);
  const [enlCentre1, setEnlCentre1] = useState<Point>({ x: 0, y: 0 });

  // Step 2 details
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
        return `Translation by $\\begin{pmatrix} ${step.vector[0]} \\\\ ${step.vector[1]} \\end{pmatrix}$`;
      case 'reflect':
        if (step.axis === 'x-axis') return 'Reflection in the $x$-axis';
        if (step.axis === 'y-axis') return 'Reflection in the $y$-axis';
        if (step.axis === 'y=x') return 'Reflection in $y = x$';
        if (step.axis === 'y=-x') return 'Reflection in $y = -x$';
        if (typeof step.axis === 'object' && step.axis.type === 'horizontal') {
          return `Reflection in $y = ${step.axis.y}$`;
        }
        if (typeof step.axis === 'object' && step.axis.type === 'vertical') {
          return `Reflection in $x = ${step.axis.x}$`;
        }
        return 'Reflection';
      case 'rotate':
        return step.angle === 270
          ? `Rotation $90^\\circ$ CW ($270^\\circ$ ACW) about $(${step.centre.x}, ${step.centre.y})$`
          : `Rotation $${step.angle}^\\circ$ about $(${step.centre.x}, ${step.centre.y})$`;
      case 'enlarge':
        return `Enlargement ($k = ${step.scaleFactor}$) about $(${step.centre.x}, ${step.centre.y})$`;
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
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-2.5">
        <div className="flex items-center space-x-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--primary)]/10 text-[var(--primary)] uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            <span>CSEC Successive Transformations</span>
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] bg-clip-text text-transparent">
          Combined Transformations Studio
        </h1>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-0.5">
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium leading-relaxed">
            Try two moves in a row. Compare the result when you change the order.
          </p>

          {/* Compact Right-Aligned Mode Switcher */}
          <div className="ml-auto inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-hover)] border border-[var(--border)] shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => setMode('sequence')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all whitespace-nowrap text-center cursor-pointer ${
                mode === 'sequence'
                  ? 'bg-[var(--primary)] text-white shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              Apply moves in order (1 → 2)
            </button>
            <button
              type="button"
              onClick={() => setMode('compare')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                mode === 'compare'
                  ? 'bg-[var(--primary)] text-white shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              <GitCompare className="w-3 h-3 shrink-0" />
              <span>Try both orders</span>
            </button>
          </div>
        </div>
      </div>

      {/* Explanation of the two tabs & CSEC order warning */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-xs leading-relaxed flex gap-3">
          <Info className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="text-[var(--text)] block">What the two tabs at the top do</strong>
            <p className="text-[var(--muted)]">
              <strong>Apply moves in order (1 → 2):</strong> follows one sequence step by step from Object <MathText math="P" /> to Intermediate Image <MathText math="P'" /> and then Final Image <MathText math="P''" />.{' '}
              <strong>Try both orders:</strong> compares doing <MathText math="T_1" /> then <MathText math="T_2" /> side by side against doing <MathText math="T_2" /> then <MathText math="T_1" />.
            </p>
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs leading-relaxed flex gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="text-[var(--text)] block">Why order matters in CSEC Mathematics</strong>
            <p className="text-[var(--muted)]">
              The second transformation acts on the <strong>intermediate image <MathText math="P'" /></strong>, not on the original object <MathText math="P" />. Reversing the order usually moves the shape to a different place. Only special pairs (such as two translations) always give the same final image.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Presets & Actions Toolbar */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider mr-1">
            Try an example:
          </span>
          {[
            { id: 'trans_ref', label: 'Translation + Reflection' },
            { id: 'two_trans', label: 'Two Translations' },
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

      {/* 3. Main Body: Apply in order or compare both orders */}
      {mode === 'sequence' ? (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Coordinate Workspace (65% width) */}
          <div className="order-2 space-y-4 lg:order-1 lg:col-span-8">
            <div className="p-4 sm:p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col items-center space-y-4">
              {/* Step-by-step animation bar */}
              <div className="w-full p-3 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => jumpToStage(Math.max(0, animStage - 1) as 0 | 1 | 2)}
                    disabled={animStage === 0 && !isPlaying}
                    aria-label="Previous stage"
                    className="p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
                  >
                    <SkipBack className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handlePlayAnimation}
                    className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Animate P → P′ → P″'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToStage(Math.min(2, animStage + 1) as 0 | 1 | 2)}
                    disabled={animStage === 2 && !isPlaying}
                    aria-label="Next stage"
                    className="p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="font-bold text-[var(--primary)]">
                  {animProgress <= 0.001 && 'Showing: Object P'}
                  {animProgress > 0.001 && animProgress < 0.999 && 'Animating Step 1 (T₁): P → P′'}
                  {Math.abs(animProgress - 1) <= 0.001 && "Showing: Intermediate P′ (after Step 1)"}
                  {animProgress > 1.001 && animProgress < 1.999 && 'Animating Step 2 (T₂): P′ → P″'}
                  {animProgress >= 1.999 && "Showing: Final P″ (after Step 2)"}
                </span>
              </div>

              {/* Transformations Taking Place Row — directly above the graph */}
              <div
                aria-label="Transformations taking place"
                className="w-full p-3 rounded-2xl bg-[var(--surface-hover)]/70 border border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() => jumpToStage(0)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                    animStage === 0
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:border-emerald-500/40'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <span className="font-black">Object P</span>
                </button>

                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] min-w-0 max-w-full overflow-x-auto scrollbar-hidden">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[var(--primary)] shrink-0">
                    T₁:
                  </span>
                  <span className="font-bold text-[var(--text)] whitespace-nowrap">
                    <RichMathText text={getStepDescription(step1)} />
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                </div>

                <button
                  type="button"
                  onClick={() => jumpToStage(1)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                    animStage === 1
                      ? 'bg-blue-500/15 border-blue-500/50 text-blue-700 dark:text-blue-300'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:border-blue-500/40'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
                  <span className="font-black">Intermediate P'</span>
                </button>

                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] min-w-0 max-w-full overflow-x-auto scrollbar-hidden">
                  <span className="text-[10px] font-black uppercase tracking-wider text-rose-500 shrink-0">
                    T₂:
                  </span>
                  <span className="font-bold text-[var(--text)] whitespace-nowrap">
                    <RichMathText text={getStepDescription(step2)} />
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                </div>

                <button
                  type="button"
                  onClick={() => jumpToStage(2)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                    animStage === 2
                      ? 'bg-rose-500/15 border-rose-500/50 text-rose-700 dark:text-rose-300'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:border-rose-500/40'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <span className="font-black">Final P''</span>
                </button>
              </div>

              {(() => {
                const isAnimatingT1 = animProgress > 0.001 && animProgress < 1;
                const isAtIntermediate = Math.abs(animProgress - 1) <= 0.001;
                const isAnimatingT2 = animProgress > 1.001 && animProgress < 1.999;
                const isSettledFinal = animProgress >= 1.999;

                const movingT1Poly = isAnimatingT1
                  ? interpolateStep(objectPoly, step1, animProgress)
                  : image1;
                const movingT2Poly = isAnimatingT2
                  ? interpolateStep(image1, step2, animProgress - 1)
                  : finalImageA;

                return (
                  <InteractiveCoordinateGrid
                    objectPolygon={objectPoly}
                    imagePolygon={isSettledFinal ? finalImageA : undefined}
                    objectLabel="Object P"
                    imageLabel="Final P″"
                    imageVertexLabels={['A″', 'B″', 'C″']}
                    extraSvgContent={helpers => {
                      const { toScreenX, toScreenY } = helpers;
                      return (
                        <>
                          {isAnimatingT1 && renderStepGuideSvg(step1, objectPoly, movingT1Poly, helpers)}
                          {(isAnimatingT2 || isSettledFinal) && renderStepGuideSvg(step2, image1, movingT2Poly, helpers)}

                          {/* Intermediate P' polygon (moving during T1, settled dashed blue during T2/final) */}
                          {(animProgress > 0.001) && (isAnimatingT1 || isAtIntermediate ? movingT1Poly : image1).length >= 3 && (() => {
                            const pPrimePoly = isAnimatingT1 ? movingT1Poly : image1;
                            const cx = pPrimePoly.reduce((s, p) => s + p.x, 0) / pPrimePoly.length;
                            const cy = pPrimePoly.reduce((s, p) => s + p.y, 0) / pPrimePoly.length;
                            return (
                              <g className="pointer-events-none">
                                <polygon
                                  points={pPrimePoly.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                                  fill={isAnimatingT1 || isAtIntermediate ? 'rgba(59, 130, 246, 0.22)' : 'rgba(59, 130, 246, 0.12)'}
                                  stroke="#3b82f6"
                                  strokeWidth={isAnimatingT1 || isAtIntermediate ? '2.5' : '2'}
                                  strokeDasharray={isAnimatingT1 ? undefined : '6 4'}
                                />
                                {pPrimePoly.map((p, idx) => (
                                  <g key={`pprime-v-${idx}`}>
                                    <circle
                                      cx={toScreenX(p.x)}
                                      cy={toScreenY(p.y)}
                                      r="4.5"
                                      fill="#3b82f6"
                                      stroke="#ffffff"
                                      strokeWidth="1.5"
                                    />
                                    {isAtIntermediate && (
                                      <text
                                        x={toScreenX(p.x) + 10}
                                        y={toScreenY(p.y) - 8}
                                        paintOrder="stroke"
                                        stroke="var(--surface)"
                                        strokeWidth="4"
                                        className="text-[11px] font-black fill-blue-600 dark:fill-blue-400"
                                      >
                                        {String.fromCharCode(65 + idx)}′ ({p.x}, {p.y})
                                      </text>
                                    )}
                                  </g>
                                ))}
                                <text
                                  x={toScreenX(cx)}
                                  y={toScreenY(cy) + 4}
                                  textAnchor="middle"
                                  paintOrder="stroke"
                                  stroke="var(--surface)"
                                  strokeWidth="3"
                                  className="text-[11px] font-black fill-blue-600 dark:fill-blue-400"
                                >
                                  P′
                                </text>
                              </g>
                            );
                          })()}

                          {/* Moving Final P'' polygon during T2 animation */}
                          {isAnimatingT2 && movingT2Poly.length >= 3 && (() => {
                            const cx = movingT2Poly.reduce((s, p) => s + p.x, 0) / movingT2Poly.length;
                            const cy = movingT2Poly.reduce((s, p) => s + p.y, 0) / movingT2Poly.length;
                            return (
                              <g className="pointer-events-none">
                                <polygon
                                  points={movingT2Poly.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                                  fill="rgba(244, 63, 94, 0.2)"
                                  stroke="#f43f5e"
                                  strokeWidth="2.5"
                                />
                                {movingT2Poly.map((p, idx) => (
                                  <circle
                                    key={`pdouble-v-${idx}`}
                                    cx={toScreenX(p.x)}
                                    cy={toScreenY(p.y)}
                                    r="4.5"
                                    fill="#f43f5e"
                                    stroke="#ffffff"
                                    strokeWidth="1.5"
                                  />
                                ))}
                                <text
                                  x={toScreenX(cx)}
                                  y={toScreenY(cy) + 4}
                                  textAnchor="middle"
                                  paintOrder="stroke"
                                  stroke="var(--surface)"
                                  strokeWidth="3"
                                  className="text-[11px] font-black fill-rose-600 dark:fill-rose-400"
                                >
                                  P″
                                </text>
                              </g>
                            );
                          })()}
                        </>
                      );
                    }}
                    interactive={true}
                    onObjectChange={setObjectPoly}
                    width={560}
                    height={540}
                  />
                );
              })()}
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
                      <div className="flex items-center justify-between font-bold text-emerald-600 dark:text-emerald-400">
                        <span>Object {label}</span>
                        <span>({pt.x}, {pt.y})</span>
                      </div>
                      <div className="flex items-center justify-between font-bold text-blue-600 dark:text-blue-400">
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
          <div className="order-1 space-y-6 lg:order-2 lg:col-span-4">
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

              {/* Step 1 details */}
              {type1 === 'translate' && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--muted)]">Horizontal (x):</span>
                    <div className="w-24">
                      <SignedNumberInput
                        aria-label="First transformation horizontal x"
                        value={vec1[0]}
                        onChange={val => { if (val !== '' && val !== '-' && Number.isFinite(Number(val))) setVec1([Number(val), vec1[1]]); }}
                        containerClassName="rounded-lg bg-[var(--surface-hover)]"
                        className="px-2 py-1 text-center text-xs font-bold text-[var(--text)]"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--muted)]">Vertical (y):</span>
                    <div className="w-24">
                      <SignedNumberInput
                        aria-label="First transformation vertical y"
                        value={vec1[1]}
                        onChange={val => { if (val !== '' && val !== '-' && Number.isFinite(Number(val))) setVec1([vec1[0], Number(val)]); }}
                        containerClassName="rounded-lg bg-[var(--surface-hover)]"
                        className="px-2 py-1 text-center text-xs font-bold text-[var(--text)]"
                      />
                    </div>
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
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--muted)]">Scale Factor k:</span>
                    <div className="w-24">
                      <SignedNumberInput
                        step={0.5}
                        aria-label="First transformation scale factor k"
                        value={enlK1}
                        onChange={val => { if (val !== '' && val !== '-' && Number.isFinite(Number(val))) setEnlK1(Number(val)); }}
                        containerClassName="rounded-lg bg-[var(--surface-hover)]"
                        className="px-2 py-1 text-center text-xs font-bold text-[var(--text)]"
                      />
                    </div>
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

              {/* Step 2 details */}
              {type2 === 'translate' && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--muted)]">Horizontal (x):</span>
                    <div className="w-24">
                      <SignedNumberInput
                        aria-label="Second transformation horizontal x"
                        value={vec2[0]}
                        onChange={val => { if (val !== '' && val !== '-' && Number.isFinite(Number(val))) setVec2([Number(val), vec2[1]]); }}
                        containerClassName="rounded-lg bg-[var(--surface-hover)]"
                        className="px-2 py-1 text-center text-xs font-bold text-[var(--text)]"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--muted)]">Vertical (y):</span>
                    <div className="w-24">
                      <SignedNumberInput
                        aria-label="Second transformation vertical y"
                        value={vec2[1]}
                        onChange={val => { if (val !== '' && val !== '-' && Number.isFinite(Number(val))) setVec2([vec2[0], Number(val)]); }}
                        containerClassName="rounded-lg bg-[var(--surface-hover)]"
                        className="px-2 py-1 text-center text-xs font-bold text-[var(--text)]"
                      />
                    </div>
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
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--muted)]">Scale Factor k:</span>
                    <div className="w-24">
                      <SignedNumberInput
                        step={0.5}
                        aria-label="Second transformation scale factor k"
                        value={enlK2}
                        onChange={val => { if (val !== '' && val !== '-' && Number.isFinite(Number(val))) setEnlK2(Number(val)); }}
                        containerClassName="rounded-lg bg-[var(--surface-hover)]"
                        className="px-2 py-1 text-center text-xs font-bold text-[var(--text)]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Compare both orders */
        <div className="space-y-6">
          {/* Show whether the order changed the result */}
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
                {isCommutative ? 'Same final image for this shape' : 'Changing the order changed the final image'}
              </h3>
              <p className="text-xs mt-1 leading-relaxed opacity-90">
                {isCommutative
                  ? 'For this shape, both orders give the same final coordinates. Try another shape to see if it stays the same.'
                  : 'Changing the order gave a different result. In an exam, follow the order in the question.'}
              </p>
            </div>
          </div>

          {/* Compare mode animation toolbar */}
          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePlayCompareAnimation}
                className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                {isComparePlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isComparePlaying ? 'Pause' : 'Animate both orders side by side'}</span>
              </button>
              <button
                type="button"
                onClick={() => { setIsComparePlaying(false); setCompareProgress(2); }}
                className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)] font-bold cursor-pointer"
              >
                Show Final
              </button>
            </div>
            <span className="font-bold text-[var(--primary)]">
              {compareProgress < 1
                ? 'Step 1 running in both orders...'
                : compareProgress < 2
                ? 'Step 2 running on each intermediate image...'
                : 'Showing final positions P″ and Q″'}
            </span>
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

              <div className="p-2.5 rounded-xl bg-[var(--surface-hover)] border border-[var(--border)] flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                <span className="text-emerald-600 dark:text-emerald-400">P</span>
                <ArrowRight className="w-3 h-3 text-[var(--primary)] shrink-0" />
                <span className="px-2 py-0.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text)]">
                  <span className="text-[var(--primary)] mr-1">T₁:</span>
                  <RichMathText text={getStepDescription(step1)} />
                </span>
                <ArrowRight className="w-3 h-3 text-rose-500 shrink-0" />
                <span className="px-2 py-0.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text)]">
                  <span className="text-rose-500 mr-1">T₂:</span>
                  <RichMathText text={getStepDescription(step2)} />
                </span>
                <ArrowRight className="w-3 h-3 text-rose-500 shrink-0" />
                <span className="text-rose-600 dark:text-rose-400">P''</span>
              </div>

              <div className="flex justify-center">
                {(() => {
                  const movingA1 = compareProgress < 1 ? interpolateStep(objectPoly, step1, compareProgress) : image1;
                  const movingA2 = compareProgress >= 1 && compareProgress < 2 ? interpolateStep(image1, step2, compareProgress - 1) : finalImageA;
                  return (
                    <InteractiveCoordinateGrid
                      objectPolygon={objectPoly}
                      imagePolygon={compareProgress >= 1.999 ? finalImageA : undefined}
                      objectLabel="Object P"
                      imageLabel="Final P''"
                      extraSvgContent={helpers => {
                        const { toScreenX, toScreenY } = helpers;
                        return (
                          <>
                            {compareProgress > 0.001 && (
                              <polygon
                                points={movingA1.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                                fill="rgba(59, 130, 246, 0.14)"
                                stroke="#3b82f6"
                                strokeWidth="2"
                                strokeDasharray={compareProgress >= 1 ? '5 3' : undefined}
                              />
                            )}
                            {compareProgress >= 1 && compareProgress < 1.999 && (
                              <polygon
                                points={movingA2.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                                fill="rgba(244, 63, 94, 0.18)"
                                stroke="#f43f5e"
                                strokeWidth="2.5"
                              />
                            )}
                          </>
                        );
                      }}
                      width={380}
                      height={360}
                    />
                  );
                })()}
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

              <div className="p-2.5 rounded-xl bg-[var(--surface-hover)] border border-[var(--border)] flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                <span className="text-emerald-600 dark:text-emerald-400">P</span>
                <ArrowRight className="w-3 h-3 text-rose-500 shrink-0" />
                <span className="px-2 py-0.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text)]">
                  <span className="text-rose-500 mr-1">T₂:</span>
                  <RichMathText text={getStepDescription(step2)} />
                </span>
                <ArrowRight className="w-3 h-3 text-[var(--primary)] shrink-0" />
                <span className="px-2 py-0.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text)]">
                  <span className="text-[var(--primary)] mr-1">T₁:</span>
                  <RichMathText text={getStepDescription(step1)} />
                </span>
                <ArrowRight className="w-3 h-3 text-amber-500 shrink-0" />
                <span className="text-amber-600 dark:text-amber-400">Q''</span>
              </div>

              <div className="flex justify-center">
                {(() => {
                  const movingB1 = compareProgress < 1 ? interpolateStep(objectPoly, step2, compareProgress) : image2B;
                  const movingB2 = compareProgress >= 1 && compareProgress < 2 ? interpolateStep(image2B, step1, compareProgress - 1) : finalImageB;
                  return (
                    <InteractiveCoordinateGrid
                      objectPolygon={objectPoly}
                      imagePolygon={compareProgress >= 1.999 ? finalImageB : undefined}
                      objectLabel="Object P"
                      imageLabel="Final Q''"
                      extraSvgContent={helpers => {
                        const { toScreenX, toScreenY } = helpers;
                        return (
                          <>
                            {compareProgress > 0.001 && (
                              <polygon
                                points={movingB1.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                                fill="rgba(59, 130, 246, 0.14)"
                                stroke="#3b82f6"
                                strokeWidth="2"
                                strokeDasharray={compareProgress >= 1 ? '5 3' : undefined}
                              />
                            )}
                            {compareProgress >= 1 && compareProgress < 1.999 && (
                              <polygon
                                points={movingB2.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                                fill="rgba(244, 63, 94, 0.18)"
                                stroke="#f43f5e"
                                strokeWidth="2.5"
                              />
                            )}
                          </>
                        );
                      }}
                      width={380}
                      height={360}
                    />
                  );
                })()}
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
