/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  Point,
  Polygon,
  enlargePolygon,
  reflectPoint,
  rotatePoint,
  round,
  translatePolygon,
} from '../../engine/mathEngine';
import { useTheme } from '../../context/ThemeContext';
import { MathText } from './MathText';
import { RichMathText } from './RichMathText';
import { isSpeechSupported, speakText, stopSpeech } from '../../utils/speech';
import { SpeechSpeedPill } from '../common/MathSpeechControls';

export type MirrorLineSpec =
  | { kind: 'x-axis'; label?: string }
  | { kind: 'y-axis'; label?: string }
  | { kind: 'y=x'; label?: string }
  | { kind: 'y=-x'; label?: string }
  | { kind: 'vertical'; value: number; label?: string }
  | { kind: 'horizontal'; value: number; label?: string };

export interface AnimationStepDef {
  title: string;
  explanation: string;
  /** Optional natural spoken script (falls back to title + explanation + math). */
  voiceScript?: string;
  math?: string;
  /** Scene phase identifier controlling what is drawn/animated at this step. */
  phase: string;
  /** Optional label for the key takeaway badge. */
  callout?: string;
}

export interface AnimatedExampleConfig {
  id: string;
  tabLabel: string;
  title: string;
  prompt: string;
  mode:
    | 'overview-showcase'
    | 'grid-quadrants'
    | 'grid-plot'
    | 'grid-polygon'
    | 'grid-count'
    | 'translation'
    | 'reflection'
    | 'rotation'
    | 'rotation-angles'
    | 'rotation-rules'
    | 'bisector'
    | 'enlargement';
  gridMin?: number;
  gridMax?: number;
  objectPolygon?: Polygon;
  imagePolygon?: Polygon;
  objectLabel?: string;
  imageLabel?: string;
  vertexLabels?: string[];
  imageVertexLabels?: string[];
  /** Point for grid-plot mode or start point for grid-count mode. */
  targetPoint?: Point;
  targetLabel?: string;
  /** Second point for grid-count mode. */
  endPoint?: Point;
  endLabel?: string;
  /** Translation vector [a, b]. */
  vector?: [number, number];
  /** If true, highlights finding object from image (reverse translation / reflection). */
  reverseMode?: boolean;
  /** Reflection mirror line spec. */
  mirrorLine?: MirrorLineSpec;
  /** Rotation or enlargement centre. */
  centre?: Point;
  centreLabel?: string;
  /** Signed rotation angle in degrees (+ = anticlockwise, - = clockwise). */
  angle?: number;
  /** Enlargement scale factor k (positive, fractional, or negative). */
  scaleFactor?: number;
  /** Show corner quadrant labels I, II, III, IV (use only on intro lessons). */
  showQuadrants?: boolean;
  /** Step-by-step teaching cards + synced animation phases. */
  steps: AnimationStepDef[];
}

function getMirrorAxis(spec: MirrorLineSpec) {
  switch (spec.kind) {
    case 'x-axis':
      return 'x-axis' as const;
    case 'y-axis':
      return 'y-axis' as const;
    case 'y=x':
      return 'y=x' as const;
    case 'y=-x':
      return 'y=-x' as const;
    case 'vertical':
      return { type: 'vertical' as const, x: spec.value };
    case 'horizontal':
      return { type: 'horizontal' as const, y: spec.value };
  }
}

function getMirrorDefaultLabel(spec: MirrorLineSpec): string {
  if (spec.label) return spec.label;
  switch (spec.kind) {
    case 'x-axis':
      return 'x-axis (y = 0)';
    case 'y-axis':
      return 'y-axis (x = 0)';
    case 'y=x':
      return 'y = x';
    case 'y=-x':
      return 'y = -x';
    case 'vertical':
      return `x = ${spec.value}`;
    case 'horizontal':
      return `y = ${spec.value}`;
  }
}

function polygonCentroid(poly: Polygon): Point {
  if (!poly.length) return { x: 0, y: 0 };
  const sx = poly.reduce((acc, p) => acc + p.x, 0);
  const sy = poly.reduce((acc, p) => acc + p.y, 0);
  return { x: sx / poly.length, y: sy / poly.length };
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface AnimatedLessonStageProps {
  config: AnimatedExampleConfig;
  /** Optional external callback when active step changes. */
  onStepChange?: (stepIndex: number) => void;
}

export const AnimatedLessonStage: React.FC<AnimatedLessonStageProps> = ({
  config,
  onStepChange,
}) => {
  const { colorMode } = useTheme();
  const uid = useId().replace(/:/g, '');
  const speechAvailable = isSpeechSupported();

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [animProgress, setAnimProgress] = useState(1);
  const [viewState, setViewState] = useState<{ zoom: number; panX: number; panY: number }>({
    zoom: 1,
    panX: 0,
    panY: 0,
  });

  const isPlayingRef = useRef(false);
  const stepIndexRef = useRef(0);
  const voiceEnabledRef = useRef(true);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const stepListRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragPanRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);

  const clearScheduledAdvance = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const stopAll = useCallback(() => {
    clearScheduledAdvance();
    stopSpeech();
    isPlayingRef.current = false;
    setIsPlaying(false);
  }, [clearScheduledAdvance]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    stepIndexRef.current = stepIndex;
    onStepChange?.(stepIndex);
  }, [stepIndex, onStepChange]);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  // Reset cleanly when switching to a different example/config
  useEffect(() => {
    stopAll();
    stopAnimation();
    setStepIndex(0);
    setAnimProgress(prefersReducedMotion() ? 1 : 0);
    setViewState({ zoom: 1, panX: 0, panY: 0 });
    return () => {
      stopAll();
      stopAnimation();
    };
  }, [config.id, stopAll, stopAnimation]);

  // Animate progress 0 -> 1 whenever stepIndex changes
  useEffect(() => {
    stopAnimation();
    if (prefersReducedMotion()) {
      setAnimProgress(1);
      return;
    }
    setAnimProgress(0);
    const startTime = performance.now();
    const activePhase = config.steps[stepIndex]?.phase ?? '';
    const duration =
      activePhase === 'count-others'
        ? 2100
        : activePhase === 'count-a' || activePhase === 'connect'
        ? 1550
        : 1150;

    const tick = (now: number) => {
      const p = clamp01((now - startTime) / duration);
      setAnimProgress(p);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => stopAnimation();
  }, [stepIndex, config.id, config.steps, stopAnimation]);

  // Advance / speak loop starting from ANY current step
  const playStep = useCallback(
    (idx: number) => {
      clearScheduledAdvance();
      stopSpeech();
      const step = config.steps[idx];
      if (!step) {
        stopAll();
        return;
      }

      const advanceAfterStep = () => {
        if (!isPlayingRef.current) return;
        const nextIdx = idx + 1;
        if (nextIdx >= config.steps.length) {
          isPlayingRef.current = false;
          setIsPlaying(false);
          return;
        }
        timerRef.current = window.setTimeout(() => {
          if (!isPlayingRef.current) return;
          setStepIndex(nextIdx);
          playStep(nextIdx);
        }, 450);
      };

      if (voiceEnabledRef.current && speechAvailable) {
        const script =
          step.voiceScript ??
          `Step ${idx + 1}. ${step.title}. ${step.explanation}${step.math ? `. ${step.math}` : ''}`;
        let ended = false;
        const started = speakText(script, {
          clipId: `${config.id}-step-${idx}`,
          onEnd: () => {
            if (!ended) {
              ended = true;
              advanceAfterStep();
            }
          },
          onError: () => {
            if (!ended) {
              ended = true;
              timerRef.current = window.setTimeout(advanceAfterStep, 2200);
            }
          },
        });
        if (!started) {
          timerRef.current = window.setTimeout(advanceAfterStep, 3600);
        }
      } else {
        timerRef.current = window.setTimeout(advanceAfterStep, 3600);
      }
    },
    [clearScheduledAdvance, config.id, config.steps, speechAvailable, stopAll]
  );

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopAll();
      return;
    }
    const startIdx =
      stepIndex >= config.steps.length - 1 ? 0 : stepIndex;
    if (startIdx !== stepIndex) {
      setStepIndex(startIdx);
    }
    isPlayingRef.current = true;
    setIsPlaying(true);
    playStep(startIdx);
  };

  const jumpToStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(config.steps.length - 1, nextIdx));
    clearScheduledAdvance();
    stopSpeech();
    setStepIndex(clamped);
    // If already playing, immediately continue voiceover from the new current step
    if (isPlayingRef.current) {
      playStep(clamped);
    }
  };

  const handleToggleVoice = () => {
    const next = !voiceEnabledRef.current;
    voiceEnabledRef.current = next;
    setVoiceEnabled(next);
    if (!next) {
      stopSpeech();
    } else if (isPlayingRef.current) {
      clearScheduledAdvance();
      playStep(stepIndexRef.current);
    }
  };

  const currentStep = config.steps[stepIndex] ?? config.steps[0];
  const eased = easeInOutCubic(animProgress);
  const phase = currentStep?.phase ?? '';

  // SVG Coordinate Plane geometry
  const width = 480;
  const height = 480;
  const padding = 34;
  const gridMin = config.gridMin ?? -6;
  const gridMax = config.gridMax ?? 6;
  const range = gridMax - gridMin;
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;
  const toX = (x: number) => padding + ((x - gridMin) / range) * innerW;
  const toY = (y: number) => height - (padding + ((y - gridMin) / range) * innerH);
  const unitPx = innerW / range;

  const MIN_ZOOM = 0.75;
  const MAX_ZOOM = 3;
  const clampPan = useCallback((zoom: number, panX: number, panY: number) => {
    const viewW = width / zoom;
    const viewH = height / zoom;
    const maxOffsetX = Math.max(width * 0.35, Math.abs(width - viewW) * 0.65);
    const maxOffsetY = Math.max(height * 0.35, Math.abs(height - viewH) * 0.65);
    return {
      zoom,
      panX: Math.max(-maxOffsetX, Math.min(maxOffsetX, panX)),
      panY: Math.max(-maxOffsetY, Math.min(maxOffsetY, panY)),
    };
  }, []);

  // Mouse-wheel zoom centered on the cursor (non-passive so scrolling inside the graph does not jump the page)
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY === 0) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;

      setViewState(prev => {
        const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((prev.zoom * factor).toFixed(3))));
        if (Math.abs(nextZoom - prev.zoom) < 0.001) return prev;
        const prevW = width / prev.zoom;
        const prevH = height / prev.zoom;
        const prevX = (width - prevW) / 2 + prev.panX;
        const prevY = (height - prevH) / 2 + prev.panY;
        const anchorX = prevX + nx * prevW;
        const anchorY = prevY + ny * prevH;

        const nextW = width / nextZoom;
        const nextH = height / nextZoom;
        const nextX = anchorX - nx * nextW;
        const nextY = anchorY - ny * nextH;
        const nextPanX = nextX - (width - nextW) / 2;
        const nextPanY = nextY - (height - nextH) / 2;
        return clampPan(nextZoom, nextPanX, nextPanY);
      });
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [clampPan]);

  const handleZoomBy = (factor: number) => {
    setViewState(prev => {
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((prev.zoom * factor).toFixed(3))));
      if (Math.abs(nextZoom - 1) < 0.02) return { zoom: 1, panX: 0, panY: 0 };
      return clampPan(nextZoom, prev.panX, prev.panY);
    });
  };

  const handleResetView = () => {
    setViewState({ zoom: 1, panX: 0, panY: 0 });
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (viewState.zoom <= 1.01) return;
    dragPanRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: viewState.panX,
      startPanY: viewState.panY,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragPanRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const viewW = width / viewState.zoom;
    const viewH = height / viewState.zoom;
    const dx = ((e.clientX - drag.startClientX) / rect.width) * viewW;
    const dy = ((e.clientY - drag.startClientY) / rect.height) * viewH;
    setViewState(prev => clampPan(prev.zoom, drag.startPanX - dx, drag.startPanY - dy));
  };

  const handleSvgPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragPanRef.current?.pointerId === e.pointerId) {
      dragPanRef.current = null;
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
  };

  const viewBoxW = width / viewState.zoom;
  const viewBoxH = height / viewState.zoom;
  const viewBoxX = (width - viewBoxW) / 2 + viewState.panX;
  const viewBoxY = (height - viewBoxH) / 2 + viewState.panY;
  const isViewModified =
    Math.abs(viewState.zoom - 1) > 0.01 || Math.abs(viewState.panX) > 1 || Math.abs(viewState.panY) > 1;

  const isDark = colorMode === 'dark';
  const gridStroke = isDark ? '#334155' : '#cbd5e1';
  const axisStroke = isDark ? '#e2e8f0' : '#1e293b';

  const objectPoly = config.objectPolygon ?? [];
  const objLabels = config.vertexLabels ?? ['A', 'B', 'C', 'D', 'E'];
  const imgLabels = config.imageVertexLabels ?? ["A'", "B'", "C'", "D'", "E'"];
  const objShapeLabel = config.objectLabel ?? 'T';
  const imgShapeLabel = config.imageLabel ?? "T'";

  const computedImagePoly = useMemo<Polygon>(() => {
    if (config.imagePolygon && config.imagePolygon.length) return config.imagePolygon;
    if (!objectPoly.length) return [];
    if (config.mode === 'translation' && config.vector) {
      return translatePolygon(objectPoly, config.vector);
    }
    if (config.mode === 'reflection' && config.mirrorLine) {
      const axis = getMirrorAxis(config.mirrorLine);
      return objectPoly.map(p => reflectPoint(p, axis));
    }
    if ((config.mode === 'rotation' || config.mode === 'rotation-rules') && config.angle !== undefined) {
      const c = config.centre ?? { x: 0, y: 0 };
      return objectPoly.map(p => rotatePoint(p, config.angle!, c));
    }
    if (config.mode === 'enlargement' && config.scaleFactor !== undefined) {
      const c = config.centre ?? { x: 0, y: 0 };
      return enlargePolygon(objectPoly, config.scaleFactor, c);
    }
    return [];
  }, [config, objectPoly]);

  const ticks = useMemo(() => {
    const arr: number[] = [];
    for (let v = gridMin; v <= gridMax; v++) arr.push(v);
    return arr;
  }, [gridMin, gridMax]);

  // Helper to render crisp polygon with centroid shape label & vertex labels
  const renderPolygonGroup = (
    poly: Polygon,
    opts: {
      stroke: string;
      fill: string;
      dashed?: boolean;
      opacity?: number;
      shapeLabel?: string;
      shapeLabelColor?: string;
      vertexLabels?: string[];
      showCoords?: boolean;
      showVertices?: boolean;
      vertexOffsetSign?: number;
      dotRadius?: number;
    }
  ) => {
    if (!poly.length) return null;
    const centroid = polygonCentroid(poly);
    const sign = opts.vertexOffsetSign ?? 1;
    return (
      <g opacity={opts.opacity ?? 1}>
        <polygon
          points={poly.map(p => `${toX(p.x)},${toY(p.y)}`).join(' ')}
          fill={opts.fill}
          stroke={opts.stroke}
          strokeWidth={2.5}
          strokeDasharray={opts.dashed ? '6 4' : undefined}
          strokeLinejoin="round"
        />
        {opts.shapeLabel && poly.length >= 3 && (
          <text
            x={toX(centroid.x)}
            y={toY(centroid.y)}
            textAnchor="middle"
            dominantBaseline="middle"
            paintOrder="stroke"
            stroke="var(--surface)"
            strokeWidth={4}
            className={`text-sm font-black select-none ${opts.shapeLabelColor ?? ''}`}
          >
            {opts.shapeLabel}
          </text>
        )}
        {(opts.showVertices ?? true) &&
          poly.map((p, i) => {
            const lbl = opts.vertexLabels?.[i] ?? '';
            const coordText = opts.showCoords ? `(${round(p.x, 1)}, ${round(p.y, 1)})` : '';
            const estW = Math.max(16, `${lbl}${coordText}`.length * 6.4);
            let dx = p.x >= centroid.x ? 9 * sign : -9 * sign;
            let anchor: 'start' | 'end' = dx >= 0 ? 'start' : 'end';
            const px = toX(p.x);
            const py = toY(p.y);
            // Flip label inward so near-edge vertices are not clipped by stage-clip
            if (anchor === 'start' && px + dx + estW > width - padding - 4) {
              dx = -Math.abs(dx);
              anchor = 'end';
            } else if (anchor === 'end' && px + dx - estW < padding + 4) {
              dx = Math.abs(dx);
              anchor = 'start';
            }
            const rawDy = p.y >= centroid.y ? -9 : 14;
            const ly = Math.max(padding + 12, Math.min(height - padding - 6, py + rawDy));
            return (
              <g key={`v-${i}`}>
                <circle
                  cx={px}
                  cy={py}
                  r={opts.dotRadius ?? 4.8}
                  fill={opts.stroke}
                  stroke="var(--surface)"
                  strokeWidth={1.8}
                />
                {(lbl || opts.showCoords) && (
                  <text
                    x={px + dx}
                    y={ly}
                    textAnchor={anchor}
                    paintOrder="stroke"
                    stroke="var(--surface)"
                    strokeWidth={3.5}
                    className="text-[11px] font-black select-none"
                    fill={opts.stroke}
                  >
                    {lbl}
                    {coordText}
                  </text>
                )}
              </g>
            );
          })}
      </g>
    );
  };

  // Draw step-by-step jump arcs between (x1, y1) and (x2, y2)
  const renderJumpArcs = (
    from: Point,
    to: Point,
    horizProgress: number,
    vertProgress: number,
    colorH = '#0ea5e9',
    colorV = '#f59e0b'
  ) => {
    const dx = Math.round(to.x - from.x);
    const dy = Math.round(to.y - from.y);
    const hSteps = Math.abs(dx);
    const vSteps = Math.abs(dy);
    const hDir = dx >= 0 ? 1 : -1;
    const vDir = dy >= 0 ? 1 : -1;

    const hVisible = Math.min(hSteps, horizProgress * hSteps);
    const vVisible = Math.min(vSteps, vertProgress * vSteps);

    const nodes: React.ReactNode[] = [];

    for (let i = 0; i < hSteps; i++) {
      if (hVisible < i + 0.05) break;
      const x1 = toX(from.x + i * hDir);
      const x2 = toX(from.x + (i + 1) * hDir);
      const y = toY(from.y);
      const midX = (x1 + x2) / 2;
      const arcY = y + (dy >= 0 ? 16 : -16);
      const segFrac = clamp01(hVisible - i);
      nodes.push(
        <path
          key={`jh-${i}`}
          d={`M ${x1} ${y} Q ${midX} ${arcY} ${x2} ${y}`}
          fill="none"
          stroke={colorH}
          strokeWidth={2.4}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - segFrac}
        />
      );
    }
    if (dx !== 0 && horizProgress > 0.3) {
      const labelX = toX(from.x + dx / 2);
      const labelY = toY(from.y) + (dy >= 0 ? 28 : -18);
      nodes.push(
        <text
          key="jh-lbl"
          x={labelX}
          y={labelY}
          textAnchor="middle"
          paintOrder="stroke"
          stroke="var(--surface)"
          strokeWidth={4}
          fill={colorH}
          className="text-[11px] font-black select-none"
        >
          {dx > 0 ? `+${dx} right` : `${dx} left`}
        </text>
      );
    }

    for (let j = 0; j < vSteps; j++) {
      if (vVisible < j + 0.05) break;
      const x = toX(to.x);
      const y1 = toY(from.y + j * vDir);
      const y2 = toY(from.y + (j + 1) * vDir);
      const midY = (y1 + y2) / 2;
      const arcX = x + (dx >= 0 ? 16 : -16);
      const segFrac = clamp01(vVisible - j);
      nodes.push(
        <path
          key={`jv-${j}`}
          d={`M ${x} ${y1} Q ${arcX} ${midY} ${x} ${y2}`}
          fill="none"
          stroke={colorV}
          strokeWidth={2.4}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - segFrac}
        />
      );
    }
    if (dy !== 0 && vertProgress > 0.3) {
      const labelX = toX(to.x) + (dx >= 0 ? 20 : -20);
      const labelY = toY(from.y + dy / 2) + 4;
      nodes.push(
        <text
          key="jv-lbl"
          x={labelX}
          y={labelY}
          textAnchor={dx >= 0 ? 'start' : 'end'}
          paintOrder="stroke"
          stroke="var(--surface)"
          strokeWidth={4}
          fill={colorV}
          className="text-[11px] font-black select-none"
        >
          {dy > 0 ? `+${dy} up` : `${dy} down`}
        </text>
      );
    }

    return nodes;
  };

  const renderMirrorLine = (spec: MirrorLineSpec, opacity = 1) => {
    const lbl = getMirrorDefaultLabel(spec);
    let x1 = padding;
    let y1 = toY(0);
    let x2 = width - padding;
    let y2 = toY(0);
    let lx = width - padding - 8;
    let ly = toY(0) - 10;

    if (spec.kind === 'x-axis') {
      x1 = padding;
      y1 = toY(0);
      x2 = width - padding;
      y2 = toY(0);
      lx = width - padding - 8;
      ly = toY(0) - 10;
    } else if (spec.kind === 'y-axis') {
      x1 = toX(0);
      y1 = padding;
      x2 = toX(0);
      y2 = height - padding;
      lx = toX(0) + 8;
      ly = padding + 18;
    } else if (spec.kind === 'vertical') {
      x1 = toX(spec.value);
      y1 = padding;
      x2 = toX(spec.value);
      y2 = height - padding;
      lx = toX(spec.value) + 8;
      ly = padding + 18;
    } else if (spec.kind === 'horizontal') {
      x1 = padding;
      y1 = toY(spec.value);
      x2 = width - padding;
      y2 = toY(spec.value);
      lx = width - padding - 8;
      ly = toY(spec.value) - 10;
    } else if (spec.kind === 'y=x') {
      x1 = toX(gridMin);
      y1 = toY(gridMin);
      x2 = toX(gridMax);
      y2 = toY(gridMax);
      lx = toX(gridMax - 1.5);
      ly = toY(gridMax - 1.5) - 12;
    } else if (spec.kind === 'y=-x') {
      x1 = toX(gridMin);
      y1 = toY(-gridMin);
      x2 = toX(gridMax);
      y2 = toY(-gridMax);
      lx = toX(gridMin + 1.5);
      ly = toY(-gridMin - 1.5) - 12;
    }

    return (
      <g opacity={opacity}>
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="#f59e0b"
          strokeWidth={3.2}
          strokeDasharray="8 5"
        />
        <text
          x={lx}
          y={ly}
          textAnchor={spec.kind === 'vertical' || spec.kind === 'y-axis' ? 'start' : 'end'}
          paintOrder="stroke"
          stroke="var(--surface)"
          strokeWidth={4}
          fill="#d97706"
          className="text-xs font-black select-none"
        >
          {lbl}
        </text>
      </g>
    );
  };

  // Perpendicular distance marker between object vertex and mirror image vertex
  const renderEqualDistanceGuide = (p: Point, q: Point, progress: number) => {
    const mid: Point = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
    const dist = round(Math.hypot(mid.x - p.x, mid.y - p.y), 1);
    const sx = toX(p.x);
    const sy = toY(p.y);
    const mx = toX(mid.x);
    const my = toY(mid.y);
    const qx = toX(q.x);
    const qy = toY(q.y);

    // Tiny right-angle marker at midpoint
    const dx = qx - sx;
    const dy = qy - sy;
    const len = Math.hypot(dx, dy) || 1;
    const ux = (dx / len) * 7;
    const uy = (dy / len) * 7;
    const px = -uy;
    const py = ux;

    return (
      <g opacity={progress}>
        <line
          x1={sx}
          y1={sy}
          x2={qx}
          y2={qy}
          stroke="#64748b"
          strokeWidth={1.6}
          strokeDasharray="4 3"
        />
        {/* Right-angle square at mirror line */}
        <path
          d={`M ${mx - ux} ${my - uy} L ${mx - ux + px} ${my - uy + py} L ${mx + px} ${my + py}`}
          fill="none"
          stroke="#f59e0b"
          strokeWidth={1.8}
        />
        {/* Midpoint dot */}
        <circle cx={mx} cy={my} r={3.5} fill="#f59e0b" />
        {/* Distance badges */}
        {dist >= 0.5 && (
          <>
            <text
              x={(sx + mx) / 2}
              y={(sy + my) / 2 - 7}
              textAnchor="middle"
              paintOrder="stroke"
              stroke="var(--surface)"
              strokeWidth={3.5}
              fill="#10b981"
              className="text-[10px] font-black select-none"
            >
              {dist}
            </text>
            <text
              x={(mx + qx) / 2}
              y={(my + qy) / 2 - 7}
              textAnchor="middle"
              paintOrder="stroke"
              stroke="var(--surface)"
              strokeWidth={3.5}
              fill="#f43f5e"
              className="text-[10px] font-black select-none"
            >
              {dist}
            </text>
          </>
        )}
      </g>
    );
  };

  // Single non-duplicate centre marker
  const renderCentreMarker = (c: Point, customLabel?: string) => {
    const lbl = customLabel
      ? /\(\s*-?\d/.test(customLabel)
        ? customLabel
        : `${customLabel} (${c.x}, ${c.y})`
      : `C (${c.x}, ${c.y})`;
    return (
      <g>
        <circle cx={toX(c.x)} cy={toY(c.y)} r={9} fill="rgba(139, 92, 246, 0.2)" />
        <circle
          cx={toX(c.x)}
          cy={toY(c.y)}
          r={5.5}
          fill="#8b5cf6"
          stroke="var(--surface)"
          strokeWidth={2}
        />
        <text
          x={toX(c.x) + 10}
          y={toY(c.y) - 10}
          paintOrder="stroke"
          stroke="var(--surface)"
          strokeWidth={4}
          fill="#7c3aed"
          className="text-[11px] font-black select-none"
        >
          {lbl}
        </text>
      </g>
    );
  };

  // Render scene contents based on mode & phase
  const renderScene = () => {
    // 1. Overview Showcase (shows all 4 transformations cleanly)
    if (config.mode === 'overview-showcase') {
      const base = objectPoly;
      if (phase === 'slide') {
        const vec: [number, number] = [3, 2];
        const moved = translatePolygon(base, [vec[0] * eased, vec[1] * eased]);
        return (
          <>
            {renderPolygonGroup(base, { stroke: '#10b981', fill: 'rgba(16,185,129,0.12)', dashed: true, shapeLabel: 'T', shapeLabelColor: 'fill-emerald-600 dark:fill-emerald-400', vertexLabels: objLabels, opacity: 0.7 })}
            {renderPolygonGroup(moved, { stroke: '#f43f5e', fill: 'rgba(244,63,94,0.2)', shapeLabel: "T'", shapeLabelColor: 'fill-rose-600 dark:fill-rose-400', vertexLabels: imgLabels })}
          </>
        );
      }
      if (phase === 'flip') {
        const flipped = base.map(p => ({ x: p.x + (-p.x - p.x) * eased, y: p.y }));
        return (
          <>
            {renderMirrorLine({ kind: 'y-axis', label: 'Mirror line' })}
            {renderPolygonGroup(base, { stroke: '#10b981', fill: 'rgba(16,185,129,0.14)', shapeLabel: 'T', shapeLabelColor: 'fill-emerald-600 dark:fill-emerald-400', vertexLabels: objLabels, opacity: 0.6 })}
            {renderPolygonGroup(flipped, { stroke: '#f43f5e', fill: 'rgba(244,63,94,0.2)', shapeLabel: "T'", shapeLabelColor: 'fill-rose-600 dark:fill-rose-400', vertexLabels: imgLabels })}
          </>
        );
      }
      if (phase === 'turn') {
        const turned = base.map(p => rotatePoint(p, 90 * eased, { x: 0, y: 0 }));
        return (
          <>
            {renderCentreMarker({ x: 0, y: 0 }, 'Centre (0, 0)')}
            {renderPolygonGroup(base, { stroke: '#10b981', fill: 'rgba(16,185,129,0.14)', shapeLabel: 'T', shapeLabelColor: 'fill-emerald-600 dark:fill-emerald-400', vertexLabels: objLabels, opacity: 0.6 })}
            {renderPolygonGroup(turned, { stroke: '#f43f5e', fill: 'rgba(244,63,94,0.2)', shapeLabel: "T'", shapeLabelColor: 'fill-rose-600 dark:fill-rose-400', vertexLabels: imgLabels })}
          </>
        );
      }
      if (phase === 'enlarge') {
        const scaled = enlargePolygon(base, 1 + 0.8 * eased, { x: 0, y: 0 });
        return (
          <>
            {renderCentreMarker({ x: 0, y: 0 }, 'Centre (0, 0)')}
            {renderPolygonGroup(base, { stroke: '#10b981', fill: 'rgba(16,185,129,0.16)', shapeLabel: 'T', shapeLabelColor: 'fill-emerald-600 dark:fill-emerald-400', vertexLabels: objLabels, opacity: 0.65 })}
            {renderPolygonGroup(scaled, { stroke: '#f43f5e', fill: 'rgba(244,63,94,0.18)', shapeLabel: "T'", shapeLabelColor: 'fill-rose-600 dark:fill-rose-400', vertexLabels: imgLabels })}
          </>
        );
      }
      return (
        <>
          {renderPolygonGroup(base, { stroke: '#10b981', fill: 'rgba(16,185,129,0.2)', shapeLabel: objShapeLabel, shapeLabelColor: 'fill-emerald-700 dark:fill-emerald-300', vertexLabels: objLabels, showCoords: phase === 'labels' })}
          {(phase === 'image' || phase === 'labels') &&
            renderPolygonGroup(computedImagePoly, { stroke: '#f43f5e', fill: 'rgba(244,63,94,0.18)', dashed: true, shapeLabel: imgShapeLabel, shapeLabelColor: 'fill-rose-700 dark:fill-rose-300', vertexLabels: imgLabels, showCoords: phase === 'labels', opacity: eased })}
        </>
      );
    }

    // 2. Grid Quadrants
    if (config.mode === 'grid-quadrants') {
      const quads = [
        { id: 'I', x: toX(0), y: padding, w: width - padding - toX(0), h: toY(0) - padding, signs: '(+, +)', desc: 'x > 0, y > 0', color: 'rgba(16,185,129,0.16)', text: '#059669' },
        { id: 'II', x: padding, y: padding, w: toX(0) - padding, h: toY(0) - padding, signs: '(−, +)', desc: 'x < 0, y > 0', color: 'rgba(59,130,246,0.16)', text: '#2563eb' },
        { id: 'III', x: padding, y: toY(0), w: toX(0) - padding, h: height - padding - toY(0), signs: '(−, −)', desc: 'x < 0, y < 0', color: 'rgba(245,158,11,0.18)', text: '#d97706' },
        { id: 'IV', x: toX(0), y: toY(0), w: width - padding - toX(0), h: height - padding - toY(0), signs: '(+, −)', desc: 'x > 0, y < 0', color: 'rgba(244,63,94,0.16)', text: '#e11d48' },
      ];
      return (
        <>
          {quads.map(q => {
            const active = phase === 'all' || phase === q.id || (phase === 'origin' && false);
            return (
              <g key={q.id} opacity={active ? (phase === q.id ? 1 : 0.85) : 0.25}>
                <rect x={q.x} y={q.y} width={q.w} height={q.h} fill={q.color} />
                <text x={q.x + q.w / 2} y={q.y + q.h / 2 - 12} textAnchor="middle" fill={q.text} className="text-2xl font-black select-none">
                  {q.id}
                </text>
                <text x={q.x + q.w / 2} y={q.y + q.h / 2 + 10} textAnchor="middle" fill={q.text} className="text-sm font-black font-mono select-none">
                  {q.signs}
                </text>
                <text x={q.x + q.w / 2} y={q.y + q.h / 2 + 28} textAnchor="middle" fill="var(--muted)" className="text-[11px] font-bold select-none">
                  {q.desc}
                </text>
              </g>
            );
          })}
          {phase === 'origin' && (
            <g>
              <circle cx={toX(0)} cy={toY(0)} r={14 * (0.6 + 0.4 * eased)} fill="rgba(139,92,246,0.28)" />
              <circle cx={toX(0)} cy={toY(0)} r={6} fill="#8b5cf6" stroke="var(--surface)" strokeWidth={2} />
              <text x={toX(0) + 12} y={toY(0) - 12} paintOrder="stroke" stroke="var(--surface)" strokeWidth={4} fill="#7c3aed" className="text-xs font-black">
                Origin (0, 0)
              </text>
            </g>
          )}
        </>
      );
    }

    // 3. Plotting a Point Step by Step
    if (config.mode === 'grid-plot' && config.targetPoint) {
      const tp = config.targetPoint;
      const lbl = config.targetLabel ?? `P(${tp.x}, ${tp.y})`;
      const showX = phase === 'move-x' || phase === 'move-y' || phase === 'plot';
      const showY = phase === 'move-y' || phase === 'plot';
      const showDot = phase === 'plot';

      const curX = phase === 'move-x' ? tp.x * eased : showX ? tp.x : 0;
      const curY = phase === 'move-y' ? tp.y * eased : showY ? tp.y : 0;

      return (
        <>
          {/* Origin highlight */}
          <circle cx={toX(0)} cy={toY(0)} r={phase === 'origin' ? 10 : 5} fill="#8b5cf6" stroke="var(--surface)" strokeWidth={2} />
          {phase === 'origin' && (
            <text x={toX(0) + 12} y={toY(0) - 12} paintOrder="stroke" stroke="var(--surface)" strokeWidth={4} fill="#7c3aed" className="text-xs font-black">
              Start at (0, 0)
            </text>
          )}
          {/* Jump arcs along x and y */}
          {showX && renderJumpArcs({ x: 0, y: 0 }, tp, phase === 'move-x' ? eased : 1, phase === 'move-y' ? eased : showY ? 1 : 0)}
          {/* Guide lines when plotted */}
          {showDot && (
            <g opacity={eased}>
              <line x1={toX(tp.x)} y1={toY(0)} x2={toX(tp.x)} y2={toY(tp.y)} stroke="#10b981" strokeWidth={1.8} strokeDasharray="4 4" />
              <line x1={toX(0)} y1={toY(tp.y)} x2={toX(tp.x)} y2={toY(tp.y)} stroke="#10b981" strokeWidth={1.8} strokeDasharray="4 4" />
            </g>
          )}
          {/* Moving marker */}
          <circle cx={toX(curX)} cy={toY(curY)} r={showDot ? 8 : 6.5} fill="#10b981" stroke="var(--surface)" strokeWidth={2.5} />
          {showDot && (
            <text
              x={toX(tp.x) + (tp.x >= 0 ? 12 : -12)}
              y={toY(tp.y) + (tp.y >= 0 ? -12 : 18)}
              textAnchor={tp.x >= 0 ? 'start' : 'end'}
              paintOrder="stroke"
              stroke="var(--surface)"
              strokeWidth={4}
              fill="#059669"
              className="text-sm font-black"
            >
              {lbl}
            </text>
          )}
        </>
      );
    }

    // 4. Drawing a Polygon Step by Step
    if (config.mode === 'grid-polygon' && objectPoly.length >= 3) {
      const count = phase === 'plot-a' ? 1 : phase === 'plot-b' ? 2 : 3;
      const showEdges = phase === 'connect' || phase === 'complete';
      const showFill = phase === 'complete';
      return (
        <>
          {showFill && (
            <polygon
              points={objectPoly.map(p => `${toX(p.x)},${toY(p.y)}`).join(' ')}
              fill="rgba(16,185,129,0.22)"
              stroke="#10b981"
              strokeWidth={2.5}
              opacity={eased}
            />
          )}
          {showEdges &&
            objectPoly.map((p, i) => {
              const next = objectPoly[(i + 1) % objectPoly.length];
              const edgeFrac = phase === 'complete' ? 1 : clamp01(eased * objectPoly.length - i);
              return (
                <line
                  key={`edge-${i}`}
                  x1={toX(p.x)}
                  y1={toY(p.y)}
                  x2={toX(p.x + (next.x - p.x) * edgeFrac)}
                  y2={toY(p.y + (next.y - p.y) * edgeFrac)}
                  stroke="#10b981"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                />
              );
            })}
          {objectPoly.slice(0, count).map((p, i) => (
            <g key={`gp-${i}`}>
              <circle cx={toX(p.x)} cy={toY(p.y)} r={6} fill="#10b981" stroke="var(--surface)" strokeWidth={2} />
              <text
                x={toX(p.x) + (i === 1 ? 10 : -10)}
                y={toY(p.y) + (i === 2 ? -10 : 18)}
                textAnchor={i === 1 ? 'start' : 'end'}
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={4}
                fill="#059669"
                className="text-xs font-black"
              >
                {objLabels[i]}({p.x}, {p.y})
              </text>
            </g>
          ))}
          {showFill && (
            <text
              x={toX(polygonCentroid(objectPoly).x)}
              y={toY(polygonCentroid(objectPoly).y)}
              textAnchor="middle"
              dominantBaseline="middle"
              paintOrder="stroke"
              stroke="var(--surface)"
              strokeWidth={4}
              fill="#047857"
              className="text-sm font-black"
            >
              {objShapeLabel}
            </text>
          )}
        </>
      );
    }

    // 5. Counting Squares Between Two Points (no vector arrow drawn)
    if (config.mode === 'grid-count' && config.targetPoint && config.endPoint) {
      const a = config.targetPoint;
      const b = config.endPoint;
      const showH = phase === 'count-x' || phase === 'count-y' || phase === 'vector';
      const showV = phase === 'count-y' || phase === 'vector';
      return (
        <>
          {showH && renderJumpArcs(a, b, phase === 'count-x' ? eased : 1, phase === 'count-y' ? eased : showV ? 1 : 0)}
          <circle cx={toX(a.x)} cy={toY(a.y)} r={6.5} fill="#10b981" stroke="var(--surface)" strokeWidth={2} />
          <text x={toX(a.x) + (a.x > b.x ? 10 : -10)} y={toY(a.y) + 18} textAnchor={a.x > b.x ? 'start' : 'end'} paintOrder="stroke" stroke="var(--surface)" strokeWidth={4} fill="#059669" className="text-xs font-black">
            {config.targetLabel ?? `A(${a.x}, ${a.y})`}
          </text>
          <circle cx={toX(b.x)} cy={toY(b.y)} r={6.5} fill="#f43f5e" stroke="var(--surface)" strokeWidth={2} />
          <text x={toX(b.x) + (b.x >= a.x ? 10 : -10)} y={toY(b.y) - 10} textAnchor={b.x >= a.x ? 'start' : 'end'} paintOrder="stroke" stroke="var(--surface)" strokeWidth={4} fill="#e11d48" className="text-xs font-black">
            {config.endLabel ?? `B(${b.x}, ${b.y})`}
          </text>
        </>
      );
    }

    // 6. TRANSLATION (point-by-point count & plot OR find-vector/reverse/describe — never draws a vector arrow)
    if (config.mode === 'translation' && config.vector && objectPoly.length) {
      const [vx, vy] = config.vector;
      const isPointByPoint = config.steps.some(s => s.phase === 'connect');

      if (isPointByPoint) {
        const imagePoly = computedImagePoly;
        const pA = objectPoly[0];
        const pAEnd = imagePoly[0];
        const pB = objectPoly[1];
        const pBEnd = imagePoly[1];
        const pC = objectPoly[2];
        const pCEnd = imagePoly[2];

        const renderPlottedImageVertex = (pt: Point | undefined, label: string, visible: boolean) => {
          if (!pt || !visible) return null;
          const centroid = polygonCentroid(imagePoly);
          const dx = pt.x >= centroid.x ? 9 : -9;
          const dy = pt.y >= centroid.y ? -9 : 14;
          const anchor = dx >= 0 ? 'start' : 'end';
          return (
            <g key={`img-pt-${label}`}>
              <circle cx={toX(pt.x)} cy={toY(pt.y)} r={8.5} fill="rgba(244,63,94,0.22)" />
              <circle cx={toX(pt.x)} cy={toY(pt.y)} r={5.2} fill="#f43f5e" stroke="var(--surface)" strokeWidth={2} />
              <text
                x={toX(pt.x) + dx}
                y={toY(pt.y) + dy}
                textAnchor={anchor}
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={3.5}
                fill="#f43f5e"
                className="text-[11px] font-black select-none"
              >
                {label}({round(pt.x, 1)}, {round(pt.y, 1)})
              </text>
            </g>
          );
        };

        const hText = vx > 0 ? `+${vx} right` : vx < 0 ? `${vx} left` : '0 across';
        const vText = vy > 0 ? `+${vy} up` : vy < 0 ? `${vy} down` : '0 up/down';

        // Phase: count-a (jump across then up from A to A', then plot A')
        const aHorizP = phase === 'count-a' ? clamp01(eased / 0.52) : 0;
        const aVertP = phase === 'count-a' ? clamp01((eased - 0.48) / 0.44) : 0;
        const showDotA =
          (phase === 'count-a' && aVertP > 0.85) ||
          phase === 'count-others' ||
          phase === 'connect';

        // Phase: count-others (jump B -> B' first half, then C -> C' second half)
        const bHorizP = phase === 'count-others' ? clamp01(eased / 0.25) : 0;
        const bVertP = phase === 'count-others' ? clamp01((eased - 0.23) / 0.23) : 0;
        const showDotB =
          (phase === 'count-others' && eased >= 0.44) || phase === 'connect';

        const cHorizP = phase === 'count-others' ? clamp01((eased - 0.5) / 0.25) : 0;
        const cVertP = phase === 'count-others' ? clamp01((eased - 0.73) / 0.23) : 0;
        const showDotC =
          (phase === 'count-others' && eased >= 0.92) || phase === 'connect';

        // Moving dot tracker for count-a
        const trackerPos =
          phase === 'count-a'
            ? {
                x: pA.x + (pAEnd.x - pA.x) * aHorizP,
                y: pA.y + (pAEnd.y - pA.y) * aVertP,
              }
            : null;

        const fillOpacity = phase === 'connect' ? clamp01((eased - 0.62) / 0.35) : 0;

        return (
          <>
            {/* Object T */}
            {renderPolygonGroup(objectPoly, {
              stroke: '#10b981',
              fill: 'rgba(16,185,129,0.2)',
              shapeLabel: objShapeLabel,
              shapeLabelColor: 'fill-emerald-700 dark:fill-emerald-300',
              vertexLabels: objLabels,
              showCoords: phase === 'start' || phase === 'analyze',
            })}

            {/* Vector breakdown label during Analyse phase (no vector arrow) */}
            {phase === 'analyze' && (
              <g opacity={eased}>
                <circle
                  cx={toX(pA.x)}
                  cy={toY(pA.y)}
                  r={11 + 3 * Math.sin(eased * Math.PI)}
                  fill="rgba(14,165,233,0.18)"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                />
                <rect
                  x={padding + 10}
                  y={padding + 10}
                  width={176}
                  height={44}
                  rx={10}
                  fill="var(--surface)"
                  stroke="var(--primary)"
                  strokeWidth={1.6}
                  opacity={0.96}
                />
                <text x={padding + 20} y={padding + 28} fill="var(--primary)" className="text-[11px] font-black select-none">
                  Vector move: {hText}, {vText}
                </text>
                <text x={padding + 20} y={padding + 44} fill="var(--muted)" className="text-[10px] font-bold select-none">
                  Start counting from {objLabels[0]}({pA.x}, {pA.y})
                </text>
              </g>
            )}

            {/* Jump arcs for A -> A' */}
            {phase === 'count-a' && pA && pAEnd && renderJumpArcs(pA, pAEnd, aHorizP, aVertP)}
            {trackerPos && aVertP <= 0.85 && (
              <circle
                cx={toX(trackerPos.x)}
                cy={toY(trackerPos.y)}
                r={5.5}
                fill="#0ea5e9"
                stroke="var(--surface)"
                strokeWidth={2}
              />
            )}

            {/* Jump arcs for B -> B' and C -> C' */}
            {phase === 'count-others' && pB && pBEnd && (
              <g opacity={eased >= 0.5 ? 0.35 : 1}>
                {renderJumpArcs(pB, pBEnd, bHorizP, bVertP)}
              </g>
            )}
            {phase === 'count-others' && eased >= 0.48 && pC && pCEnd && (
              <g>{renderJumpArcs(pC, pCEnd, cHorizP, cVertP)}</g>
            )}

            {/* Connect-the-dots fill & edges in phase === 'connect' */}
            {phase === 'connect' && fillOpacity > 0.02 && (
              <polygon
                points={imagePoly.map(p => `${toX(p.x)},${toY(p.y)}`).join(' ')}
                fill="rgba(244,63,94,0.2)"
                stroke="none"
                opacity={fillOpacity}
              />
            )}
            {phase === 'connect' &&
              imagePoly.map((p, i) => {
                const next = imagePoly[(i + 1) % imagePoly.length];
                const edgeFrac = clamp01((eased / 0.72) * imagePoly.length - i);
                if (edgeFrac <= 0) return null;
                return (
                  <line
                    key={`conn-edge-${i}`}
                    x1={toX(p.x)}
                    y1={toY(p.y)}
                    x2={toX(p.x + (next.x - p.x) * edgeFrac)}
                    y2={toY(p.y + (next.y - p.y) * edgeFrac)}
                    stroke="#f43f5e"
                    strokeWidth={2.6}
                    strokeLinecap="round"
                  />
                );
              })}

            {/* Plotted Image Points A', B', C' */}
            {renderPlottedImageVertex(pAEnd, imgLabels[0] ?? "A'", showDotA)}
            {renderPlottedImageVertex(pBEnd, imgLabels[1] ?? "B'", showDotB)}
            {renderPlottedImageVertex(pCEnd, imgLabels[2] ?? "C'", showDotC)}

            {/* Image Shape Label T' */}
            {phase === 'connect' && fillOpacity > 0.2 && (
              <text
                x={toX(polygonCentroid(imagePoly).x)}
                y={toY(polygonCentroid(imagePoly).y)}
                textAnchor="middle"
                dominantBaseline="middle"
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={4}
                opacity={fillOpacity}
                className="text-sm font-black select-none fill-rose-700 dark:fill-rose-300"
              >
                {imgShapeLabel}
              </text>
            )}
          </>
        );
      }

      const isReverse = config.reverseMode;
      const startPoly = isReverse ? computedImagePoly : objectPoly;
      const finishPoly = isReverse ? objectPoly : computedImagePoly;
      const activeVec: [number, number] = isReverse ? [-vx, -vy] : [vx, vy];

      const pA = startPoly[0];
      const pAEnd = finishPoly[0];

      const slideT = phase === 'slide' ? eased : phase === 'vector' || phase === 'describe' ? 1 : 0;
      const movingPoly = translatePolygon(startPoly, [activeVec[0] * slideT, activeVec[1] * slideT]);

      // Dotted trace fades out towards the end of slide!
      const traceOpacity =
        phase === 'slide'
          ? animProgress < 0.72
            ? 0.9
            : Math.max(0, 1 - (animProgress - 0.72) / 0.28) * 0.9
          : 0;

      const showJumps = phase === 'count-x' || phase === 'count-y' || phase === 'vector';
      const horizP = phase === 'count-x' ? eased : showJumps ? 1 : 0;
      const vertP = phase === 'count-y' ? eased : phase === 'vector' ? 1 : 0;

      return (
        <>
          {/* Fading dotted movement traces connecting every vertex */}
          {traceOpacity > 0.02 &&
            startPoly.map((p, i) => (
              <line
                key={`trace-${i}`}
                x1={toX(p.x)}
                y1={toY(p.y)}
                x2={toX(movingPoly[i].x)}
                y2={toY(movingPoly[i].y)}
                stroke="#64748b"
                strokeWidth={2}
                strokeDasharray="5 5"
                opacity={traceOpacity}
              />
            ))}

          {/* Jump arcs counting squares */}
          {showJumps && renderJumpArcs(pA, pAEnd, horizP, vertP)}

          {/* Reference starting shape */}
          {renderPolygonGroup(startPoly, {
            stroke: isReverse ? '#f43f5e' : '#10b981',
            fill: isReverse ? 'rgba(244,63,94,0.12)' : 'rgba(16,185,129,0.14)',
            dashed: phase !== 'start',
            opacity: phase === 'start' ? 1 : 0.65,
            shapeLabel: isReverse ? imgShapeLabel : objShapeLabel,
            shapeLabelColor: isReverse ? 'fill-rose-600 dark:fill-rose-400' : 'fill-emerald-600 dark:fill-emerald-400',
            vertexLabels: isReverse ? imgLabels : objLabels,
            showCoords: phase === 'start' || phase === 'vector',
          })}

          {/* Sliding / Final shape */}
          {phase !== 'start' &&
            renderPolygonGroup(slideT > 0 ? movingPoly : finishPoly, {
              stroke: isReverse ? '#10b981' : '#f43f5e',
              fill: isReverse ? 'rgba(16,185,129,0.22)' : 'rgba(244,63,94,0.2)',
              opacity: phase === 'count-x' || phase === 'count-y' ? 0.8 : 1,
              shapeLabel: isReverse ? objShapeLabel : imgShapeLabel,
              shapeLabelColor: isReverse ? 'fill-emerald-700 dark:fill-emerald-300' : 'fill-rose-700 dark:fill-rose-300',
              vertexLabels: isReverse ? objLabels : imgLabels,
              showCoords: phase === 'vector' || phase === 'describe',
            })}
        </>
      );
    }

    // 7. REFLECTION (animated fold/flip over mirror line + equal-distance markers)
    if (config.mode === 'reflection' && config.mirrorLine && objectPoly.length) {
      const showMirror = phase !== 'hide-mirror';
      const flipT = phase === 'flip' ? eased : phase === 'distance' || phase === 'describe' ? 1 : 0;
      const flippedPoly: Polygon = objectPoly.map((p, i) => {
        const q = computedImagePoly[i];
        return { x: p.x + (q.x - p.x) * flipT, y: p.y + (q.y - p.y) * flipT };
      });
      const showDistances = phase === 'distance' || phase === 'midpoint' || phase === 'describe';

      return (
        <>
          {showMirror && renderMirrorLine(config.mirrorLine, phase === 'mirror' ? eased : 1)}

          {showDistances &&
            objectPoly.map((p, i) => (
              <React.Fragment key={`eq-${i}`}>
                {renderEqualDistanceGuide(p, computedImagePoly[i], phase === 'describe' ? 1 : eased)}
              </React.Fragment>
            ))}

          {/* Reference Object */}
          {renderPolygonGroup(objectPoly, {
            stroke: '#10b981',
            fill: 'rgba(16,185,129,0.2)',
            shapeLabel: objShapeLabel,
            shapeLabelColor: 'fill-emerald-700 dark:fill-emerald-300',
            vertexLabels: objLabels,
            showCoords: phase === 'start' || phase === 'describe',
          })}

          {/* Animated Flipping Image or Static Image */}
          {(phase === 'flip' || phase === 'distance' || phase === 'describe' || phase === 'hide-mirror' || phase === 'midpoint' || phase === 'mirror') &&
            renderPolygonGroup(phase === 'flip' ? flippedPoly : computedImagePoly, {
              stroke: '#f43f5e',
              fill: 'rgba(244,63,94,0.2)',
              dashed: phase === 'flip' && eased < 0.99,
              shapeLabel: imgShapeLabel,
              shapeLabelColor: 'fill-rose-700 dark:fill-rose-300',
              vertexLabels: imgLabels,
              showCoords: phase === 'distance' || phase === 'describe' || phase === 'hide-mirror',
              opacity: phase === 'flip' && Math.abs(eased - 0.5) < 0.08 ? 0.45 : 1,
            })}
        </>
      );
    }

    // 8. ROTATION (smooth turning around centre + sweeping angle arc)
    if (config.mode === 'rotation' && objectPoly.length && config.angle !== undefined) {
      const c = config.centre ?? { x: 0, y: 0 };
      const theta = config.angle;
      const turnT = phase === 'rotate' ? eased : phase === 'describe' ? 1 : 0;
      const turnedPoly = objectPoly.map(p => rotatePoint(p, theta * turnT, c));

      const pA = objectPoly[0];
      const pAEnd = computedImagePoly[0];
      const rad = Math.hypot(pA.x - c.x, pA.y - c.y) * unitPx;
      const startAngleDeg = (Math.atan2(toY(pA.y) - toY(c.y), toX(pA.x) - toX(c.x)) * 180) / Math.PI;
      const sweepDeg = -theta * turnT; // SVG y is downward so math ACW (+theta) is negative SVG angle
      const endAngleRad = ((startAngleDeg + sweepDeg) * Math.PI) / 180;
      const arcEndX = toX(c.x) + rad * Math.cos(endAngleRad);
      const arcEndY = toY(c.y) + rad * Math.sin(endAngleRad);
      const largeArc = Math.abs(sweepDeg) > 180 ? 1 : 0;
      const sweepFlag = sweepDeg >= 0 ? 1 : 0;

      return (
        <>
          {/* Dashed radius arms */}
          {(phase === 'arms' || phase === 'rotate' || phase === 'describe') && (
            <g>
              <line x1={toX(c.x)} y1={toY(c.y)} x2={toX(pA.x)} y2={toY(pA.y)} stroke="#8b5cf6" strokeWidth={2} strokeDasharray="5 4" />
              {(phase === 'rotate' || phase === 'describe') && (
                <line
                  x1={toX(c.x)}
                  y1={toY(c.y)}
                  x2={toX(turnedPoly[0].x)}
                  y2={toY(turnedPoly[0].y)}
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                />
              )}
            </g>
          )}

          {/* Sweeping rotation arc */}
          {(phase === 'rotate' || phase === 'describe') && Math.abs(sweepDeg) > 1 && rad > 6 && (
            <g>
              <path
                d={`M ${toX(pA.x)} ${toY(pA.y)} A ${rad} ${rad} 0 ${largeArc} ${sweepFlag} ${arcEndX} ${arcEndY}`}
                fill="none"
                stroke="#f59e0b"
                strokeWidth={2.8}
                markerEnd={`url(#arrow-arc-${uid})`}
              />
              <text
                x={(toX(pA.x) + toX(pAEnd.x)) / 2}
                y={(toY(pA.y) + toY(pAEnd.y)) / 2 - 10}
                textAnchor="middle"
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={4}
                fill="#d97706"
                className="text-xs font-black"
              >
                {Math.abs(theta)}° {theta > 0 ? 'ACW' : 'CW'}
              </text>
            </g>
          )}

          {/* Object polygon */}
          {renderPolygonGroup(objectPoly, {
            stroke: '#10b981',
            fill: 'rgba(16,185,129,0.2)',
            shapeLabel: objShapeLabel,
            shapeLabelColor: 'fill-emerald-700 dark:fill-emerald-300',
            vertexLabels: objLabels,
            showCoords: phase === 'start' || phase === 'describe',
          })}

          {/* Rotating / Final image polygon */}
          {(phase === 'rotate' || phase === 'describe') &&
            renderPolygonGroup(turnedPoly, {
              stroke: '#f43f5e',
              fill: 'rgba(244,63,94,0.2)',
              shapeLabel: imgShapeLabel,
              shapeLabelColor: 'fill-rose-700 dark:fill-rose-300',
              vertexLabels: imgLabels,
              showCoords: phase === 'describe',
            })}

          {/* Centre marker (rendered once, no duplicate coordinates) */}
          {renderCentreMarker(c, config.centreLabel)}
        </>
      );
    }

    // 8b. COMBINED ROTATION ANGLES & RULES (shows 90° ACW, 180°, and 270° ACW / 90° CW together about origin)
    if (config.mode === 'rotation-angles' && objectPoly.length) {
      const c = config.centre ?? { x: 0, y: 0 };
      const ox = toX(c.x);
      const oy = toY(c.y);
      const pA = objectPoly[0];
      const p90 = rotatePoint(pA, 90, c);
      const p180 = rotatePoint(pA, 180, c);
      const p270 = rotatePoint(pA, 270, c);
      const rad = Math.hypot(pA.x - c.x, pA.y - c.y) * unitPx;

      const phaseOrder = ['start', 'arm-a', 'turn-90', 'turn-180', 'turn-270', 'compare'];
      const pIdx = phaseOrder.indexOf(phase);
      const startAngleRad = Math.atan2(toY(pA.y) - oy, toX(pA.x) - ox);

      const makeArc = (fromDeg: number, toDeg: number, r = rad) => {
        const a1 = startAngleRad - (fromDeg * Math.PI) / 180;
        const a2 = startAngleRad - (toDeg * Math.PI) / 180;
        const x1 = ox + r * Math.cos(a1);
        const y1 = oy + r * Math.sin(a1);
        const x2 = ox + r * Math.cos(a2);
        const y2 = oy + r * Math.sin(a2);
        const sweep = Math.abs(toDeg - fromDeg);
        const sweepFlag = toDeg >= fromDeg ? 0 : 1;
        return `M ${x1} ${y1} A ${r} ${r} 0 ${sweep > 180 ? 1 : 0} ${sweepFlag} ${x2} ${y2}`;
      };

      const rightAngleCorner = (p1: Point, p2: Point, size = 12) => {
        const v1x = toX(p1.x) - ox;
        const v1y = toY(p1.y) - oy;
        const v2x = toX(p2.x) - ox;
        const v2y = toY(p2.y) - oy;
        const l1 = Math.hypot(v1x, v1y) || 1;
        const l2 = Math.hypot(v2x, v2y) || 1;
        const u1x = (v1x / l1) * size;
        const u1y = (v1y / l1) * size;
        const u2x = (v2x / l2) * size;
        const u2y = (v2y / l2) * size;
        return `${ox + u1x},${oy + u1y} ${ox + u1x + u2x},${oy + u1y + u2y} ${ox + u2x},${oy + u2y}`;
      };

      const showArmA = pIdx >= 1;
      const armALen = phase === 'arm-a' ? eased : 1;
      const activeSweepDeg =
        phase === 'turn-90'
          ? 90 * eased
          : phase === 'turn-180'
          ? 90 + 90 * eased
          : phase === 'turn-270'
          ? 180 + 90 * eased
          : 0;
      const isSweeping = phase === 'turn-90' || phase === 'turn-180' || phase === 'turn-270';
      const sweepPt = isSweeping ? rotatePoint(pA, activeSweepDeg, c) : null;
      const sweepColor = phase === 'turn-90' ? '#0284c7' : phase === 'turn-180' ? '#d97706' : '#e11d48';

      const show90 = pIdx > 2 || (phase === 'turn-90' && eased > 0.78);
      const show180 = pIdx > 3 || (phase === 'turn-180' && eased > 0.78);
      const show270 = pIdx > 4 || (phase === 'turn-270' && eased > 0.78);

      const poly90 = objectPoly.map(p => rotatePoint(p, 90, c));
      const poly180 = objectPoly.map(p => rotatePoint(p, 180, c));
      const poly270 = objectPoly.map(p => rotatePoint(p, 270, c));

      return (
        <>
          {/* Triangle T (filled on final compare step, dashed outline during single-point steps) */}
          {objectPoly.length >= 3 && (
            <g>
              <polygon
                points={objectPoly.map(p => `${toX(p.x)},${toY(p.y)}`).join(' ')}
                fill={phase === 'compare' ? 'rgba(16,185,129,0.22)' : 'rgba(16,185,129,0.08)'}
                stroke="#10b981"
                strokeWidth={phase === 'compare' ? 2.4 : 1.5}
                strokeDasharray={phase === 'compare' ? undefined : '4 4'}
              />
              {phase === 'compare' && (
                <>
                  {objectPoly.map((pt, idx) => (
                    <circle key={`orig-dot-${idx}`} cx={toX(pt.x)} cy={toY(pt.y)} r={4} fill="#10b981" stroke="var(--surface)" strokeWidth={1.4} />
                  ))}
                  {(() => {
                    const ctr = polygonCentroid(objectPoly);
                    return (
                      <text x={toX(ctr.x)} y={toY(ctr.y) + 4} textAnchor="middle" paintOrder="stroke" stroke="var(--surface)" strokeWidth={3.5} className="text-xs font-black fill-emerald-700 dark:fill-emerald-300">
                        {objShapeLabel}
                      </text>
                    );
                  })()}
                </>
              )}
            </g>
          )}

          {/* Full rotated image triangles on the final compare step */}
          {phase === 'compare' && objectPoly.length >= 3 && (
            <g>
              {[
                { poly: poly90, stroke: '#0284c7', fill: 'rgba(2,132,199,0.2)', label: 'T₁', textClass: 'fill-sky-700 dark:fill-sky-300' },
                { poly: poly180, stroke: '#d97706', fill: 'rgba(217,119,6,0.2)', label: 'T₂', textClass: 'fill-amber-700 dark:fill-amber-300' },
                { poly: poly270, stroke: '#e11d48', fill: 'rgba(225,29,72,0.2)', label: 'T₃', textClass: 'fill-rose-700 dark:fill-rose-300' },
              ].map(shape => {
                const ctr = polygonCentroid(shape.poly);
                return (
                  <g key={shape.label}>
                    <polygon
                      points={shape.poly.map(p => `${toX(p.x)},${toY(p.y)}`).join(' ')}
                      fill={shape.fill}
                      stroke={shape.stroke}
                      strokeWidth={2.2}
                    />
                    {shape.poly.map((pt, idx) => (
                      <circle key={`${shape.label}-dot-${idx}`} cx={toX(pt.x)} cy={toY(pt.y)} r={3.8} fill={shape.stroke} stroke="var(--surface)" strokeWidth={1.3} />
                    ))}
                    <text
                      x={toX(ctr.x)}
                      y={toY(ctr.y) + 4}
                      textAnchor="middle"
                      paintOrder="stroke"
                      stroke="var(--surface)"
                      strokeWidth={3.5}
                      className={`text-xs font-black ${shape.textClass}`}
                    >
                      {shape.label}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Fixed-radius circle guide */}
          {showArmA && (
            <circle
              cx={ox}
              cy={oy}
              r={rad}
              fill="none"
              stroke="var(--muted)"
              strokeWidth={1.2}
              strokeDasharray="4 5"
              opacity={phase === 'arm-a' ? eased * 0.45 : 0.42}
            />
          )}

          {/* Radius arm OA (original) */}
          {showArmA && (
            <line
              x1={ox}
              y1={oy}
              x2={ox + (toX(pA.x) - ox) * armALen}
              y2={oy + (toY(pA.y) - oy) * armALen}
              stroke="#10b981"
              strokeWidth={2.4}
            />
          )}

          {/* Locked arms & right-angle squares for each turn */}
          {show90 && (
            <g opacity={phase === 'turn-90' || phase === 'compare' ? 1 : 0.55}>
              <line x1={ox} y1={oy} x2={toX(p90.x)} y2={toY(p90.y)} stroke="#0284c7" strokeWidth={2.2} strokeDasharray="5 4" />
              <polyline points={rightAngleCorner(pA, p90, 12)} fill="none" stroke="#0284c7" strokeWidth={2} />
            </g>
          )}
          {show180 && (
            <g opacity={phase === 'turn-180' || phase === 'compare' ? 1 : 0.55}>
              <line x1={ox} y1={oy} x2={toX(p180.x)} y2={toY(p180.y)} stroke="#d97706" strokeWidth={2.2} strokeDasharray="5 4" />
            </g>
          )}
          {show270 && (
            <g opacity={phase === 'turn-270' || phase === 'compare' ? 1 : 0.55}>
              <line x1={ox} y1={oy} x2={toX(p270.x)} y2={toY(p270.y)} stroke="#e11d48" strokeWidth={2.2} strokeDasharray="5 4" />
              <polyline points={rightAngleCorner(pA, p270, 12)} fill="none" stroke="#e11d48" strokeWidth={2} />
            </g>
          )}

          {/* Live sweeping arc and arm */}
          {isSweeping && sweepPt && activeSweepDeg > 1 && (
            <g>
              <line x1={ox} y1={oy} x2={toX(sweepPt.x)} y2={toY(sweepPt.y)} stroke={sweepColor} strokeWidth={2.4} />
              <path
                d={makeArc(phase === 'turn-90' ? 0 : phase === 'turn-180' ? 90 : 180, activeSweepDeg)}
                fill="none"
                stroke={sweepColor}
                strokeWidth={2.8}
                markerEnd={`url(#arrow-arc-${uid})`}
              />
              <circle cx={toX(sweepPt.x)} cy={toY(sweepPt.y)} r={7} fill={sweepColor} fillOpacity={0.22} />
              <circle cx={toX(sweepPt.x)} cy={toY(sweepPt.y)} r={4.8} fill={sweepColor} stroke="var(--surface)" strokeWidth={1.8} />
            </g>
          )}

          {/* Inner dashed clockwise equivalence arc from A to A3 (90° CW = 270° ACW) */}
          {(phase === 'turn-270' || phase === 'compare') && (
            <g opacity={phase === 'turn-270' ? Math.max(0.25, eased * 0.85) : 0.72}>
              <path
                d={makeArc(0, -90, rad - 13)}
                fill="none"
                stroke="#e11d48"
                strokeWidth={1.8}
                strokeDasharray="4 4"
                markerEnd={`url(#arrow-arc-${uid})`}
              />
            </g>
          )}

          {/* Faint compare arcs showing total angle steps */}
          {phase === 'compare' && (
            <g opacity={0.65}>
              <path d={makeArc(0, 90)} fill="none" stroke="#0284c7" strokeWidth={2} markerEnd={`url(#arrow-arc-${uid})`} />
              <path d={makeArc(90, 180)} fill="none" stroke="#d97706" strokeWidth={2} markerEnd={`url(#arrow-arc-${uid})`} />
              <path d={makeArc(180, 270)} fill="none" stroke="#e11d48" strokeWidth={2} markerEnd={`url(#arrow-arc-${uid})`} />
            </g>
          )}

          {/* Point A (object) */}
          <g>
            <circle cx={toX(pA.x)} cy={toY(pA.y)} r={5.5} fill="#10b981" stroke="var(--surface)" strokeWidth={2} />
            <text
              x={toX(pA.x)}
              y={toY(pA.y) - 24}
              textAnchor="middle"
              paintOrder="stroke"
              stroke="var(--surface)"
              strokeWidth={4}
              className="text-xs font-black fill-emerald-700 dark:fill-emerald-300"
            >
              A({pA.x}, {pA.y})
            </text>
            <text
              x={toX(pA.x)}
              y={toY(pA.y) - 11}
              textAnchor="middle"
              paintOrder="stroke"
              stroke="var(--surface)"
              strokeWidth={4}
              className="text-[10px] font-bold fill-emerald-600 dark:fill-emerald-400"
            >
              Start (x, y)
            </text>
          </g>

          {/* A1: 90° ACW / 270° CW */}
          {show90 && (
            <g>
              <circle cx={toX(p90.x)} cy={toY(p90.y)} r={5.5} fill="#0284c7" stroke="var(--surface)" strokeWidth={2} />
              <text
                x={padding + 8}
                y={toY(p90.y) + 22}
                textAnchor="start"
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={4}
                className="text-xs font-black fill-sky-700 dark:fill-sky-300"
              >
                A₁({p90.x}, {p90.y})
              </text>
              <text
                x={padding + 8}
                y={toY(p90.y) + 35}
                textAnchor="start"
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={4}
                className="text-[9.5px] font-bold fill-sky-600 dark:fill-sky-400"
              >
                90° ACW / 270° CW
              </text>
              <text
                x={padding + 8}
                y={toY(p90.y) + 47}
                textAnchor="start"
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={4}
                className="text-[9.5px] font-bold fill-sky-600 dark:fill-sky-400"
              >
                Rule: (−y, x)
              </text>
            </g>
          )}

          {/* A2: 180° ACW / 180° CW */}
          {show180 && (
            <g>
              <circle cx={toX(p180.x)} cy={toY(p180.y)} r={5.5} fill="#d97706" stroke="var(--surface)" strokeWidth={2} />
              <text
                x={toX(p180.x)}
                y={toY(p180.y) + 19}
                textAnchor="middle"
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={4}
                className="text-xs font-black fill-amber-700 dark:fill-amber-300"
              >
                A₂({p180.x}, {p180.y})
              </text>
              <text
                x={toX(p180.x)}
                y={toY(p180.y) + 32}
                textAnchor="middle"
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={4}
                className="text-[9.5px] font-bold fill-amber-600 dark:fill-amber-400"
              >
                180° ACW / 180° CW
              </text>
              <text
                x={toX(p180.x)}
                y={toY(p180.y) + 44}
                textAnchor="middle"
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={4}
                className="text-[9.5px] font-bold fill-amber-600 dark:fill-amber-400"
              >
                Rule: (−x, −y)
              </text>
            </g>
          )}

          {/* A3: 270° ACW / 90° CW */}
          {show270 && (
            <g>
              <circle cx={toX(p270.x)} cy={toY(p270.y)} r={5.5} fill="#e11d48" stroke="var(--surface)" strokeWidth={2} />
              <text
                x={width - padding - 8}
                y={toY(p270.y) - 39}
                textAnchor="end"
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={4}
                className="text-xs font-black fill-rose-700 dark:fill-rose-300"
              >
                A₃({p270.x}, {p270.y})
              </text>
              <text
                x={width - padding - 8}
                y={toY(p270.y) - 26}
                textAnchor="end"
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={4}
                className="text-[9.5px] font-bold fill-rose-600 dark:fill-rose-400"
              >
                270° ACW / 90° CW
              </text>
              <text
                x={width - padding - 8}
                y={toY(p270.y) - 14}
                textAnchor="end"
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={4}
                className="text-[9.5px] font-bold fill-rose-600 dark:fill-rose-400"
              >
                Rule: (y, −x)
              </text>
            </g>
          )}

          {/* Centre marker */}
          {renderCentreMarker(c, config.centreLabel)}
        </>
      );
    }

    // 8c. ROTATION USING DERIVED ORIGIN RULES (maps vertex by vertex, then connects the image triangle)
    if (config.mode === 'rotation-rules' && objectPoly.length >= 3 && computedImagePoly.length >= 3) {
      const c = config.centre ?? { x: 0, y: 0 };
      const theta = config.angle ?? 90;
      const ox = toX(c.x);
      const oy = toY(c.y);

      const phaseOrder = ['start', 'map-a', 'map-b', 'map-c', 'connect', 'describe'];
      const pIdx = phaseOrder.indexOf(phase);
      const activeVertexIdx =
        phase === 'map-a' ? 0 : phase === 'map-b' ? 1 : phase === 'map-c' ? 2 : -1;

      const makeVertexArc = (from: Point, t: number) => {
        const r = Math.hypot(from.x - c.x, from.y - c.y) * unitPx;
        const startRad = Math.atan2(toY(from.y) - oy, toX(from.x) - ox);
        const sweepDeg = -theta * t;
        const endRad = startRad + (sweepDeg * Math.PI) / 180;
        const ex = ox + r * Math.cos(endRad);
        const ey = oy + r * Math.sin(endRad);
        return {
          d: `M ${toX(from.x)} ${toY(from.y)} A ${r} ${r} 0 ${Math.abs(sweepDeg) > 180 ? 1 : 0} ${sweepDeg >= 0 ? 1 : 0} ${ex} ${ey}`,
          ex,
          ey,
        };
      };

      const ruleText =
        theta === 180 ? '(x, y) → (−x, −y)' : theta > 0 ? '(x, y) → (−y, x)' : '(x, y) → (y, −x)';

      const rightAngleCorner = (p1: Point, p2: Point, size = 12) => {
        const v1x = toX(p1.x) - ox;
        const v1y = toY(p1.y) - oy;
        const v2x = toX(p2.x) - ox;
        const v2y = toY(p2.y) - oy;
        const l1 = Math.hypot(v1x, v1y) || 1;
        const l2 = Math.hypot(v2x, v2y) || 1;
        const u1x = (v1x / l1) * size;
        const u1y = (v1y / l1) * size;
        const u2x = (v2x / l2) * size;
        const u2y = (v2y / l2) * size;
        return `${ox + u1x},${oy + u1y} ${ox + u1x + u2x},${oy + u1y + u2y} ${ox + u2x},${oy + u2y}`;
      };

      const connectEdges = [
        [computedImagePoly[0], computedImagePoly[1]],
        [computedImagePoly[1], computedImagePoly[2]],
        [computedImagePoly[2], computedImagePoly[0]],
      ];

      const angleEquiv =
        theta === 180
          ? '180° ACW / 180° CW'
          : theta > 0
          ? `${theta}° ACW / ${360 - theta}° CW`
          : `${360 + theta}° ACW / ${Math.abs(theta)}° CW`;
      const ruleBadgeLabel = activeVertexIdx >= 0
        ? `${objLabels[activeVertexIdx]}(${objectPoly[activeVertexIdx].x},${objectPoly[activeVertexIdx].y}) → ${imgLabels[activeVertexIdx]}(${computedImagePoly[activeVertexIdx].x},${computedImagePoly[activeVertexIdx].y})`
        : `${angleEquiv} · ${ruleText}`;
      const badgeWidth = activeVertexIdx >= 0 ? 196 : 258;

      return (
        <>
          {/* Compact rule / live mapping badge in top-left corner (never overlaps vertices) */}
          <g>
            <rect x={padding + 6} y={padding + 6} width={badgeWidth} height={24} rx={8} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} opacity={0.95} />
            <text x={padding + 6 + badgeWidth / 2} y={padding + 22} textAnchor="middle" className="text-[11px] font-black fill-[var(--primary)]">
              {ruleBadgeLabel}
            </text>
          </g>

          {/* Optional verification arms at the final step */}
          {phase === 'describe' && (
            <g opacity={0.7}>
              <line x1={ox} y1={oy} x2={toX(objectPoly[0].x)} y2={toY(objectPoly[0].y)} stroke="#8b5cf6" strokeWidth={1.8} strokeDasharray="5 4" />
              <line x1={ox} y1={oy} x2={toX(computedImagePoly[0].x)} y2={toY(computedImagePoly[0].y)} stroke="#8b5cf6" strokeWidth={1.8} strokeDasharray="5 4" />
              {Math.abs(theta) === 90 && (
                <polyline points={rightAngleCorner(objectPoly[0], computedImagePoly[0], 12)} fill="none" stroke="#8b5cf6" strokeWidth={1.8} />
              )}
            </g>
          )}

          {/* Object triangle T */}
          {renderPolygonGroup(objectPoly, {
            stroke: '#10b981',
            fill: 'rgba(16,185,129,0.18)',
            shapeLabel: objShapeLabel,
            shapeLabelColor: 'fill-emerald-700 dark:fill-emerald-300',
            vertexLabels: objLabels,
            showCoords: true,
          })}

          {/* Highlight active object vertex & animated mapping arc */}
          {activeVertexIdx >= 0 && (() => {
            const from = objectPoly[activeVertexIdx];
            const arc = makeVertexArc(from, eased);
            return (
              <g>
                <circle cx={toX(from.x)} cy={toY(from.y)} r={10} fill="rgba(245,158,11,0.25)" stroke="#f59e0b" strokeWidth={2} />
                {eased > 0.02 && (
                  <path
                    d={arc.d}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth={2.4}
                    strokeDasharray="5 4"
                    markerEnd={`url(#arrow-arc-${uid})`}
                  />
                )}
                <circle cx={arc.ex} cy={arc.ey} r={5} fill="#f43f5e" stroke="var(--surface)" strokeWidth={1.8} />
              </g>
            );
          })()}

          {/* Already-plotted image vertices with non-overlapping per-vertex label offsets */}
          {computedImagePoly.map((pt, i) => {
            const locked =
              pIdx > i + 1 || (activeVertexIdx === i && eased > 0.85);
            if (!locked) return null;
            const lx = i === 0 ? Math.max(padding + 8, toX(pt.x) - 52) : i === 1 ? toX(pt.x) : toX(pt.x) - 6;
            const ly = i === 0 ? toY(pt.y) + 19 : i === 1 ? toY(pt.y) - 12 : toY(pt.y) + 18;
            const anchor = i === 0 ? 'start' : i === 1 ? 'middle' : 'end';
            return (
              <g key={`rot-rule-pt-${i}`}>
                <circle cx={toX(pt.x)} cy={toY(pt.y)} r={5.2} fill="#f43f5e" stroke="var(--surface)" strokeWidth={1.8} />
                <text
                  x={lx}
                  y={ly}
                  textAnchor={anchor}
                  paintOrder="stroke"
                  stroke="var(--surface)"
                  strokeWidth={4}
                  className="text-[11px] font-black fill-rose-700 dark:fill-rose-300"
                >
                  {imgLabels[i]}({pt.x},{pt.y})
                </text>
              </g>
            );
          })}

          {/* Smoothly connected image triangle edges */}
          {phase === 'connect' && (
            <g>
              {connectEdges.map(([p1, p2], idx) => {
                const segStart = idx / 3;
                const segT = Math.max(0, Math.min(1, (eased - segStart) * 3));
                if (segT <= 0) return null;
                return (
                  <line
                    key={`ce-${idx}`}
                    x1={toX(p1.x)}
                    y1={toY(p1.y)}
                    x2={toX(p1.x) + (toX(p2.x) - toX(p1.x)) * segT}
                    y2={toY(p1.y) + (toY(p2.y) - toY(p1.y)) * segT}
                    stroke="#f43f5e"
                    strokeWidth={2.8}
                    strokeLinecap="round"
                  />
                );
              })}
              {eased > 0.85 &&
                renderPolygonGroup(computedImagePoly, {
                  stroke: '#f43f5e',
                  fill: 'rgba(244,63,94,0.2)',
                  shapeLabel: imgShapeLabel,
                  shapeLabelColor: 'fill-rose-700 dark:fill-rose-300',
                  vertexLabels: [],
                  showCoords: false,
                  showVertices: false,
                })}
            </g>
          )}

          {/* Final triangle T' */}
          {phase === 'describe' &&
            renderPolygonGroup(computedImagePoly, {
              stroke: '#f43f5e',
              fill: 'rgba(244,63,94,0.22)',
              shapeLabel: imgShapeLabel,
              shapeLabelColor: 'fill-rose-700 dark:fill-rose-300',
              vertexLabels: [],
              showCoords: false,
              showVertices: false,
            })}

          {/* Centre marker */}
          {renderCentreMarker(c, config.centreLabel)}
        </>
      );
    }

    // 9. PERPENDICULAR BISECTOR COMPASS CONSTRUCTION (with visible animated SVG compass)
    if (config.mode === 'bisector' && objectPoly.length >= 2 && computedImagePoly.length >= 2) {
      const renderCompass = (pivotX: number, pivotY: number, pencilX: number, pencilY: number, color: string) => {
        const dx = pencilX - pivotX;
        const dy = pencilY - pivotY;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        // Hinged top sits above the perpendicular bisector of pivot & pencil
        const px = -uy;
        const py = ux;
        const hingeLift = Math.max(46, Math.min(82, dist * 0.85));
        const hingeX = (pivotX + pencilX) / 2 + px * hingeLift * (py < 0 ? 1 : -1);
        const hingeY = (pivotY + pencilY) / 2 + py * hingeLift * (py < 0 ? 1 : -1);

        return (
          <g className="pointer-events-none" aria-hidden="true">
            {/* Soft shadow */}
            <line x1={hingeX} y1={hingeY} x2={pivotX} y2={pivotY} stroke="rgba(15,23,42,0.22)" strokeWidth={6} strokeLinecap="round" transform="translate(2,3)" />
            <line x1={hingeX} y1={hingeY} x2={pencilX} y2={pencilY} stroke="rgba(15,23,42,0.22)" strokeWidth={6} strokeLinecap="round" transform="translate(2,3)" />
            {/* Steel needle leg */}
            <line x1={hingeX} y1={hingeY} x2={pivotX} y2={pivotY} stroke="#64748b" strokeWidth={4.2} strokeLinecap="round" />
            <circle cx={pivotX} cy={pivotY} r={3.5} fill="#0f172a" stroke="#f8fafc" strokeWidth={1.5} />
            {/* Pencil leg */}
            <line x1={hingeX} y1={hingeY} x2={pencilX} y2={pencilY} stroke="#475569" strokeWidth={4.4} strokeLinecap="round" />
            {/* Coloured pencil tip */}
            <circle cx={pencilX} cy={pencilY} r={4.2} fill={color} stroke="#ffffff" strokeWidth={1.5} />
            {/* Compass top handle & brass hinge */}
            <line x1={hingeX} y1={hingeY} x2={hingeX + (hingeX - (pivotX + pencilX) / 2) * 0.28} y2={hingeY + (hingeY - (pivotY + pencilY) / 2) * 0.28} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
            <circle cx={hingeX} cy={hingeY} r={5.5} fill="#f59e0b" stroke="#0f172a" strokeWidth={1.5} />
            <circle cx={hingeX} cy={hingeY} r={2} fill="#fef3c7" />
          </g>
        );
      };

      const renderArcPath = (cx: number, cy: number, r: number, startRad: number, sweepRad: number) => {
        const endRad = startRad + sweepRad;
        const x1 = cx + r * Math.cos(startRad);
        const y1 = cy + r * Math.sin(startRad);
        const x2 = cx + r * Math.cos(endRad);
        const y2 = cy + r * Math.sin(endRad);
        const largeArc = Math.abs(sweepRad) > Math.PI ? 1 : 0;
        const sweepFlag = sweepRad >= 0 ? 1 : 0;
        return {
          d: `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} ${sweepFlag} ${x2} ${y2}`,
          endX: x2,
          endY: y2,
        };
      };

      const renderBisectorSet = (
        p: Point,
        q: Point,
        color: string,
        label: string,
        stage: number,
        animateArc: boolean
      ) => {
        const sx = toX(p.x);
        const sy = toY(p.y);
        const qx = toX(q.x);
        const qy = toY(q.y);
        const dx = qx - sx;
        const dy = qy - sy;
        const d = Math.hypot(dx, dy) || 1;
        const r = d * 0.68;
        const mx = (sx + qx) / 2;
        const my = (sy + qy) / 2;
        const nx = -dy / d;
        const ny = dx / d;
        const h = Math.sqrt(Math.max(0, r * r - (d / 2) * (d / 2)));
        const ix1 = mx + nx * h;
        const iy1 = my + ny * h;
        const ix2 = mx - nx * h;
        const iy2 = my - ny * h;

        const baseAngle1 = Math.atan2(dy, dx);
        const sweepRange = Math.PI * 0.86;
        const arc1Progress = stage === 1 ? eased : 1;
        const arc1 = renderArcPath(sx, sy, r, baseAngle1 - sweepRange / 2, sweepRange * arc1Progress);

        const baseAngle2 = Math.atan2(-dy, -dx);
        const arc2Progress = stage === 2 ? eased : 1;
        const arc2 = renderArcPath(qx, qy, r, baseAngle2 - sweepRange / 2, sweepRange * arc2Progress);

        const ext = 290;

        return (
          <g>
            {/* Dashed chord connecting matching pair */}
            <line x1={sx} y1={sy} x2={qx} y2={qy} stroke={color} strokeWidth={1.8} strokeDasharray="4 4" opacity={0.85} />
            {/* First compass arc from object vertex */}
            {stage >= 1 && (
              <path
                d={arc1.d}
                fill="none"
                stroke={color}
                strokeWidth={stage === 1 ? 2.2 : 1.5}
                strokeDasharray={stage === 1 ? undefined : '4 3'}
                strokeLinecap="round"
                opacity={stage === 1 ? 0.95 : 0.48}
              />
            )}
            {/* Matching compass arc from image vertex */}
            {stage >= 2 && (
              <path
                d={arc2.d}
                fill="none"
                stroke={color}
                strokeWidth={stage === 2 ? 2.2 : 1.5}
                strokeDasharray={stage === 2 ? undefined : '4 3'}
                strokeLinecap="round"
                opacity={stage === 2 ? 0.95 : 0.48}
              />
            )}
            {/* Arc intersections & perpendicular bisector line */}
            {stage >= 3 && (
              <>
                <circle cx={ix1} cy={iy1} r={3.6} fill={color} stroke="var(--surface)" strokeWidth={1} />
                <circle cx={ix2} cy={iy2} r={3.6} fill={color} stroke="var(--surface)" strokeWidth={1} />
                <line
                  x1={mx - nx * ext}
                  y1={my - ny * ext}
                  x2={mx + nx * ext}
                  y2={my + ny * ext}
                  stroke={color}
                  strokeWidth={2.6}
                  opacity={stage === 3 ? Math.max(0.25, eased) : 0.92}
                />
                <circle cx={mx} cy={my} r={3.5} fill={color} />
                <text
                  x={mx + nx * 36}
                  y={my + ny * 36}
                  textAnchor="middle"
                  paintOrder="stroke"
                  stroke="var(--surface)"
                  strokeWidth={4}
                  fill={color}
                  className="text-[10px] font-black select-none"
                >
                  {label}
                </text>
              </>
            )}
            {/* Active Animated SVG Compass during arc steps */}
            {animateArc && stage === 1 && renderCompass(sx, sy, arc1.endX, arc1.endY, color)}
            {animateArc && stage === 2 && renderCompass(qx, qy, arc2.endX, arc2.endY, color)}
          </g>
        );
      };

      const aStage =
        phase === 'join-a' ? 0
        : phase === 'arc-a1' ? 1
        : phase === 'arc-a2' ? 2
        : phase === 'bisector-a' || phase === 'bisector-b' || phase === 'centre' ? 3
        : -1;
      const bStage = phase === 'bisector-b' ? 3 : phase === 'centre' ? 3 : -1;

      return (
        <>
          {aStage >= 0 && renderBisectorSet(objectPoly[0], computedImagePoly[0], '#0ea5e9', "Bisector of AA'", aStage, phase === 'arc-a1' || phase === 'arc-a2')}
          {bStage >= 0 && renderBisectorSet(objectPoly[1], computedImagePoly[1], '#f59e0b', "Bisector of BB'", bStage, false)}

          {renderPolygonGroup(objectPoly, {
            stroke: '#10b981',
            fill: 'rgba(16,185,129,0.2)',
            shapeLabel: objShapeLabel,
            shapeLabelColor: 'fill-emerald-700 dark:fill-emerald-300',
            vertexLabels: objLabels,
          })}
          {renderPolygonGroup(computedImagePoly, {
            stroke: '#f43f5e',
            fill: 'rgba(244,63,94,0.2)',
            shapeLabel: imgShapeLabel,
            shapeLabelColor: 'fill-rose-700 dark:fill-rose-300',
            vertexLabels: imgLabels,
          })}

          {phase === 'centre' && config.centre && renderCentreMarker(config.centre, config.centreLabel)}
        </>
      );
    }

    // 10. ENLARGEMENT (construction rays + smooth scale along rays, supports k > 1, 0 < k < 1, and k < 0)
    if (config.mode === 'enlargement' && objectPoly.length && config.scaleFactor !== undefined) {
      const c = config.centre ?? { x: 0, y: 0 };
      const k = config.scaleFactor;
      const scaleT = phase === 'scale' ? eased : phase === 'describe' ? 1 : 0;
      const currentK = phase === 'scale' ? 1 + (k - 1) * scaleT : k;
      const scaledPoly = enlargePolygon(objectPoly, currentK, c);
      const showRays = phase === 'rays' || phase === 'scale' || phase === 'describe';

      return (
        <>
          {/* Construction rays extending through centre, object, and image */}
          {showRays &&
            objectPoly.map((p, i) => {
              const q = computedImagePoly[i];
              const maxDist = Math.max(
                Math.hypot(p.x - c.x, p.y - c.y),
                Math.hypot(q.x - c.x, q.y - c.y)
              );
              const dirP = k >= 0 ? p : q;
              const startPt = k >= 0 ? c : p;
              const endPt = k >= 0 ? (Math.hypot(q.x - c.x, q.y - c.y) >= Math.hypot(p.x - c.x, p.y - c.y) ? q : p) : dirP;
              const rayProgress = phase === 'rays' ? eased : 1;
              void maxDist;
              return (
                <line
                  key={`ray-${i}`}
                  x1={toX(startPt.x)}
                  y1={toY(startPt.y)}
                  x2={toX(startPt.x + (endPt.x - startPt.x) * rayProgress)}
                  y2={toY(startPt.y + (endPt.y - startPt.y) * rayProgress)}
                  stroke="#8b5cf6"
                  strokeWidth={1.8}
                  strokeDasharray="5 4"
                  opacity={0.75}
                />
              );
            })}

          {/* Reference Object polygon */}
          {renderPolygonGroup(objectPoly, {
            stroke: '#10b981',
            fill: 'rgba(16,185,129,0.2)',
            shapeLabel: objShapeLabel,
            shapeLabelColor: 'fill-emerald-700 dark:fill-emerald-300',
            vertexLabels: objLabels,
            showCoords: phase === 'start' || phase === 'describe',
          })}

          {/* Scaled / Final Image polygon */}
          {(phase === 'scale' || phase === 'describe') &&
            renderPolygonGroup(scaledPoly, {
              stroke: '#f43f5e',
              fill: 'rgba(244,63,94,0.18)',
              shapeLabel: imgShapeLabel,
              shapeLabelColor: 'fill-rose-700 dark:fill-rose-300',
              vertexLabels: imgLabels,
              showCoords: phase === 'describe',
            })}

          {/* Single Centre of Enlargement marker */}
          {renderCentreMarker(c, config.centreLabel)}
        </>
      );
    }

    return null;
  };

  return (
    <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
      {/* Top Banner */}
      <div className="px-5 py-4 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-[var(--surface-hover)]/50">
        <div>
          <h3 className="text-base sm:text-lg font-black text-[var(--text)]"><RichMathText text={config.title} /></h3>
          <p className="text-xs sm:text-sm text-[var(--muted)] font-medium mt-0.5">
            <RichMathText text={config.prompt} />
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleVoice}
            disabled={!speechAvailable}
            aria-pressed={voiceEnabled}
            title={voiceEnabled ? 'Mute voiceover' : 'Unmute voiceover'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
              voiceEnabled && speechAvailable
                ? 'border-[var(--primary)] bg-[var(--primary)]/12 text-[var(--primary)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
            } disabled:opacity-45`}
          >
            {voiceEnabled && speechAvailable ? (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>Voice On</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>Voice Off</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Split: Animated Graph + Step Cards */}
      <div className="grid lg:grid-cols-12 gap-5 p-5 items-start">
        {/* Left: Crisp SVG Coordinate Grid */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="w-full max-w-[460px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-inner">
            <svg
              ref={svgRef}
              viewBox={`${viewBoxX} ${viewBoxY} ${viewBoxW} ${viewBoxH}`}
              onPointerDown={handleSvgPointerDown}
              onPointerMove={handleSvgPointerMove}
              onPointerUp={handleSvgPointerUp}
              onPointerCancel={handleSvgPointerUp}
              className={`w-full h-auto block select-none ${
                viewState.zoom > 1.01 ? 'cursor-grab active:cursor-grabbing touch-none' : ''
              }`}
              role="img"
              aria-label={config.title}
            >
              <defs>
                <clipPath id={`stage-clip-${uid}`}>
                  <rect x={padding} y={padding} width={innerW} height={innerH} />
                </clipPath>
                <marker id={`arrow-arc-${uid}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                </marker>
              </defs>

              <g clipPath={`url(#stage-clip-${uid})`}>
                {/* Grid lines */}
                {ticks.map(v => {
                  const isOrigin = v === 0;
                  return (
                    <React.Fragment key={`gl-${v}`}>
                      <line
                        x1={toX(v)}
                        y1={padding}
                        x2={toX(v)}
                        y2={height - padding}
                        stroke={isOrigin ? axisStroke : gridStroke}
                        strokeWidth={isOrigin ? 2.2 : 1}
                      />
                      <line
                        x1={padding}
                        y1={toY(v)}
                        x2={width - padding}
                        y2={toY(v)}
                        stroke={isOrigin ? axisStroke : gridStroke}
                        strokeWidth={isOrigin ? 2.2 : 1}
                      />
                    </React.Fragment>
                  );
                })}

                {/* Quadrant labels I, II, III, IV (shown ONLY on intro graphs) */}
                {config.showQuadrants && config.mode !== 'grid-quadrants' && (
                  <g className="pointer-events-none select-none opacity-45">
                    <text x={width - padding - 10} y={padding + 16} textAnchor="end" fill="var(--muted)" className="text-[11px] font-black">I</text>
                    <text x={padding + 10} y={padding + 16} textAnchor="start" fill="var(--muted)" className="text-[11px] font-black">II</text>
                    <text x={padding + 10} y={height - padding - 8} textAnchor="start" fill="var(--muted)" className="text-[11px] font-black">III</text>
                    <text x={width - padding - 10} y={height - padding - 8} textAnchor="end" fill="var(--muted)" className="text-[11px] font-black">IV</text>
                  </g>
                )}

                {/* Active Animated Scene */}
                {renderScene()}
              </g>

              {/* Axis names */}
              <text x={width - padding + 14} y={toY(0) + 4} fill="var(--text)" className="text-xs font-black italic">x</text>
              <text x={toX(0)} y={padding - 12} textAnchor="middle" fill="var(--text)" className="text-xs font-black italic">y</text>

              {/* Crisp integer tick labels */}
              {ticks.map(v => {
                if (v === 0) return null;
                if (range > 14 && v % 2 !== 0) return null;
                return (
                  <React.Fragment key={`tk-${v}`}>
                    <text
                      x={toX(v)}
                      y={Math.min(height - padding + 14, toY(0) + 14)}
                      textAnchor="middle"
                      paintOrder="stroke"
                      stroke="var(--surface)"
                      strokeWidth={3}
                      fill="var(--muted)"
                      className="text-[9.5px] font-mono font-bold select-none"
                    >
                      {v}
                    </text>
                    <text
                      x={Math.max(padding - 8, toX(0) - 7)}
                      y={toY(v) + 3.5}
                      textAnchor="end"
                      paintOrder="stroke"
                      stroke="var(--surface)"
                      strokeWidth={3}
                      fill="var(--muted)"
                      className="text-[9.5px] font-mono font-bold select-none"
                    >
                      {v}
                    </text>
                  </React.Fragment>
                );
              })}
              <text
                x={toX(0) - 6}
                y={toY(0) + 13}
                textAnchor="end"
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={3}
                fill="var(--muted)"
                className="text-[9.5px] font-mono font-bold select-none"
              >
                0
              </text>
            </svg>
            <div className="px-3 py-1.5 border-t border-[var(--border)] bg-[var(--surface-hover)]/60 flex items-center justify-between gap-2 text-[11px] text-[var(--muted)]">
              <span className="font-semibold">
                {viewState.zoom > 1.01 ? 'Scroll to zoom · Drag to pan' : 'Scroll wheel to zoom'}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleZoomBy(1 / 1.2)}
                  disabled={viewState.zoom <= MIN_ZOOM + 0.01}
                  aria-label="Zoom out graph"
                  title="Zoom out"
                  className="p-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--primary)] disabled:opacity-40 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="min-w-[3.1rem] text-center font-mono font-bold text-[var(--text)]">
                  {Math.round(viewState.zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => handleZoomBy(1.2)}
                  disabled={viewState.zoom >= MAX_ZOOM - 0.01}
                  aria-label="Zoom in graph"
                  title="Zoom in"
                  className="p-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--primary)] disabled:opacity-40 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                {isViewModified && (
                  <button
                    type="button"
                    onClick={handleResetView}
                    aria-label="Reset graph zoom"
                    title="Reset zoom"
                    className="ml-0.5 inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--primary)] font-bold hover:border-[var(--primary)] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* VCR Control Toolbar */}
          <div className="w-full max-w-[460px] mt-3 px-3 py-2.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] flex flex-col gap-2">
            {/* Step Progress Dots */}
            <div className="flex items-center justify-center gap-1.5" role="tablist" aria-label="Example steps">
              {config.steps.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => jumpToStep(idx)}
                  aria-label={`Jump to step ${idx + 1}: ${s.title}`}
                  aria-selected={idx === stepIndex}
                  className={`h-2 rounded-full transition-all ${
                    idx === stepIndex
                      ? 'w-7 bg-[var(--primary)]'
                      : idx < stepIndex
                      ? 'w-2.5 bg-[var(--primary)]/45 hover:bg-[var(--primary)]/70'
                      : 'w-2.5 bg-[var(--border)] hover:bg-[var(--muted)]'
                  }`}
                />
              ))}
            </div>

            {/* VCR Buttons: |<  <  [Play/Pause]  >  >| */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => jumpToStep(0)}
                  aria-label="Skip to first step"
                  title="Skip to first step"
                  disabled={stepIndex === 0}
                  className="w-9 h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] flex items-center justify-center hover:border-[var(--primary)] disabled:opacity-35 transition-colors"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => jumpToStep(stepIndex - 1)}
                  aria-label="Previous step"
                  title="Previous step"
                  disabled={stepIndex === 0}
                  className="w-9 h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] flex items-center justify-center hover:border-[var(--primary)] disabled:opacity-35 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
                className={`px-5 h-10 font-bold text-xs flex items-center gap-2 shadow-sm transition-all ${
                  isPlaying
                    ? 'rounded-lg bg-amber-600 text-white hover:bg-amber-700'
                    : 'rounded-full bg-[var(--primary)] text-white hover:opacity-95'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>{stepIndex === 0 ? 'Play' : 'Resume'}</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => jumpToStep(stepIndex + 1)}
                  aria-label="Next step"
                  title="Next step"
                  disabled={stepIndex >= config.steps.length - 1}
                  className="w-9 h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] flex items-center justify-center hover:border-[var(--primary)] disabled:opacity-35 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => jumpToStep(config.steps.length - 1)}
                  aria-label="Skip to last step"
                  title="Skip to last step"
                  disabled={stepIndex >= config.steps.length - 1}
                  className="w-9 h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] flex items-center justify-center hover:border-[var(--primary)] disabled:opacity-35 transition-colors"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] font-bold text-[var(--muted)]">
              <span>
                Step {stepIndex + 1} of {config.steps.length}
                {isPlaying && voiceEnabled && speechAvailable ? ' • Playing with voiceover' : ''}
              </span>
              <SpeechSpeedPill compact />
            </div>
          </div>
        </div>

        {/* Right: Scaffolded Step-by-Step Walkthrough */}
        <div ref={stepListRef} className="lg:col-span-6 space-y-2.5">
          {config.steps.map((s, idx) => {
            const isCurrent = idx === stepIndex;
            const isPast = idx < stepIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => jumpToStep(idx)}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  isCurrent
                    ? 'border-[var(--primary)] bg-[var(--primary)]/10 shadow-xs'
                    : isPast
                    ? 'border-[var(--border)] bg-[var(--surface-hover)]/70 opacity-90 hover:opacity-100'
                    : 'border-[var(--border)] bg-[var(--surface)] opacity-70 hover:opacity-100 hover:border-[var(--primary)]/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center shrink-0 mt-0.5 ${
                      isCurrent
                        ? 'bg-[var(--primary)] text-white'
                        : isPast
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-[var(--surface-hover)] text-[var(--muted)]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs sm:text-sm font-black ${isCurrent ? 'text-[var(--primary)]' : 'text-[var(--text)]'}`}>
                        <RichMathText text={s.title} />
                      </span>
                      {s.callout && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 shrink-0">
                          <RichMathText text={s.callout} />
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text)] leading-relaxed font-medium">
                      <RichMathText text={s.explanation} />
                    </p>
                    {s.math && (
                      <div className="pt-1 text-xs sm:text-sm font-bold text-[var(--primary)] overflow-x-auto scrollbar-hidden">
                        <MathText math={s.math} />
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
