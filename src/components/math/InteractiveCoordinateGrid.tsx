/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useId, useMemo } from 'react';
import { Point, Polygon } from '../../engine/mathEngine';
import { useTheme } from '../../context/ThemeContext';

const DEFAULT_EMPTY_POLYGON: Polygon = [];

interface DragState {
  pointerId: number;
  kind: 'vertex' | 'vector';
  vertexIndex: number;
  offsetX: number;
  offsetY: number;
  startPolygon: Polygon;
  hasMoved: boolean;
}

interface PanState {
  pointerId: number;
  startLocalX: number;
  startLocalY: number;
  startPanX: number;
  startPanY: number;
  hasPanned: boolean;
}

interface InteractiveCoordinateGridProps {
  objectPolygon?: Polygon;
  imagePolygon?: Polygon;
  objectLabel?: string;
  imageLabel?: string;
  objectVertexLabels?: string[];
  imageVertexLabels?: string[];
  showObjectCoordinates?: boolean;
  showImageCoordinates?: boolean;
  showQuadrants?: boolean;
  defaultShowGridLines?: boolean;
  defaultShowGridNumbers?: boolean;
  defaultShowAxes?: boolean;
  defaultShowVector?: boolean;
  showDisplayToggles?: boolean;
  onPlotPoint?: (point: Point) => void;
  mirrorLine?: { type: 'axis' | 'horizontal' | 'vertical' | 'general' | 'diagonal'; value?: number; p1?: Point; p2?: Point; name?: string };
  centrePoint?: Point;
  centreLabel?: string;
  vector?: [number, number];
  onVectorChange?: (vector: [number, number]) => void;
  showConstructionRays?: boolean;
  width?: number;
  height?: number;
  gridMin?: number;
  gridMax?: number;
  interactive?: boolean;
  gridSnap?: boolean;
  onObjectChange?: (newPoly: Polygon) => void;
  onDragStart?: (startPoly: Polygon) => void;
  onDragEnd?: (finalPoly: Polygon, startPoly: Polygon, moved: boolean) => void;
  onDragCancel?: (startPoly: Polygon) => void;
  extraSvgContent?: (helpers: {
    toScreenX: (x: number) => number;
    toScreenY: (y: number) => number;
    viewMinX: number;
    viewMaxX: number;
    viewMinY: number;
    viewMaxY: number;
  }) => React.ReactNode;
}

export const InteractiveCoordinateGrid: React.FC<InteractiveCoordinateGridProps> = ({
  objectPolygon = DEFAULT_EMPTY_POLYGON,
  imagePolygon,
  objectLabel = 'Object',
  imageLabel = 'Image',
  objectVertexLabels,
  imageVertexLabels,
  showObjectCoordinates = true,
  showImageCoordinates = true,
  showQuadrants = false,
  defaultShowGridLines = true,
  defaultShowGridNumbers = true,
  defaultShowAxes = true,
  defaultShowVector = false,
  showDisplayToggles = true,
  onPlotPoint,
  mirrorLine,
  centrePoint,
  centreLabel = 'Centre (h, k)',
  vector,
  onVectorChange,
  showConstructionRays = false,
  width = 540,
  height = 540,
  gridMin = -6,
  gridMax = 6,
  interactive = false,
  gridSnap = true,
  onObjectChange,
  onDragStart,
  onDragEnd,
  onDragCancel,
  extraSvgContent,
}) => {
  const { colorMode } = useTheme();
  const [activeVertexIndex, setActiveVertexIndex] = useState<number | null>(null);
  const [isDraggingVector, setIsDraggingVector] = useState(false);
  const [localObjectPolygon, setLocalObjectPolygon] = useState<Polygon>(objectPolygon);
  const displayedObjectPolygon = onObjectChange ? objectPolygon : localObjectPolygon;
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [scaleMode, setScaleMode] = useState<'1:1' | '2:1' | '1:2'>('1:1');
  const [labelAllIntegers, setLabelAllIntegers] = useState(true);
  const [showVector, setShowVector] = useState(defaultShowVector);
  const [showGridLines, setShowGridLines] = useState(defaultShowGridLines);
  const [showGridNumbers, setShowGridNumbers] = useState(defaultShowGridNumbers);
  const [showAxes, setShowAxes] = useState(defaultShowAxes);
  const arrowId = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement>(null);

  const dragRef = useRef<DragState | null>(null);
  const panRef = useRef<PanState | null>(null);
  const suppressNextClickRef = useRef(false);
  const pinchDistanceRef = useRef<number | null>(null);
  const pendingPointerRef = useRef<{ clientX: number; clientY: number } | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const polygonRef = useRef<Polygon>(objectPolygon);

  useEffect(() => {
    setShowVector(defaultShowVector);
  }, [defaultShowVector]);

  useEffect(() => {
    if (!dragRef.current) {
      polygonRef.current = objectPolygon;
      if (!onObjectChange) setLocalObjectPolygon(objectPolygon);
    }
  }, [objectPolygon, onObjectChange]);

  useEffect(() => {
    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Default 1 square = 1 unit on both axes; scaleMode adjusts how many units each square jumps per axis without distorting the grid.
  const baseCentre = (gridMin + gridMax) / 2;
  const baseRange = (gridMax - gridMin) / zoom;
  const computeBaseUnitStep = (range: number): number => {
    if (range >= 6.5 && range <= 16) return 1;
    return Math.pow(2, Math.floor(Math.log2(Math.max(range / 11, 0.125))));
  };
  const baseStep = computeBaseUnitStep(baseRange);
  const xScaleMultiplier = scaleMode === '2:1' ? 2 : 1;
  const yScaleMultiplier = scaleMode === '1:2' ? 2 : 1;

  const rangeX = baseRange * xScaleMultiplier;
  const rangeY = baseRange * yScaleMultiplier;
  const viewMinX = baseCentre + panOffset.x - rangeX / 2;
  const viewMaxX = baseCentre + panOffset.x + rangeX / 2;
  const viewMinY = baseCentre + panOffset.y - rangeY / 2;
  const viewMaxY = baseCentre + panOffset.y + rangeY / 2;

  const gridStepX = baseStep * xScaleMultiplier;
  const gridStepY = baseStep * yScaleMultiplier;

  const firstGridValueX = Math.ceil(viewMinX / gridStepX - 1e-9) * gridStepX;
  const firstGridValueY = Math.ceil(viewMinY / gridStepY - 1e-9) * gridStepY;
  const gridLineCountX = Math.floor((viewMaxX - firstGridValueX) / gridStepX + 1e-9) + 1;
  const gridLineCountY = Math.floor((viewMaxY - firstGridValueY) / gridStepY + 1e-9) + 1;
  const gridLineCount = Math.max(gridLineCountX, gridLineCountY);
  const padding = 36;
  const effectiveWidth = width - 2 * padding;
  const effectiveHeight = height - 2 * padding;

  const toScreenX = (x: number) => padding + ((x - viewMinX) / rangeX) * effectiveWidth;
  const toScreenY = (y: number) => height - (padding + ((y - viewMinY) / rangeY) * effectiveHeight);
  const axisX = toScreenX(0);
  const axisY = toScreenY(0);

  const getLocalPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    if (typeof svg.getScreenCTM === 'function') {
      try {
        const ctm = svg.getScreenCTM();
        if (ctm) {
          const pt = svg.createSVGPoint();
          pt.x = clientX;
          pt.y = clientY;
          return pt.matrixTransform(ctm.inverse());
        }
      } catch {
        // Fallback
      }
    }
    const rect = svg.getBoundingClientRect();
    const rw = rect.width || width;
    const rh = rect.height || height;
    const scaleX = width / rw;
    const scaleY = height / rh;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (index: number, e: React.PointerEvent<SVGCircleElement>) => {
    e.stopPropagation();
    if (!interactive) return;
    if (dragRef.current !== null || panRef.current !== null) return;

    const localPt = getLocalPoint(e.clientX, e.clientY);
    if (!localPt) return;

    const vertex = displayedObjectPolygon[index];
    const vertexScreenX = toScreenX(vertex.x);
    const vertexScreenY = toScreenY(vertex.y);

    const startPoly = [...displayedObjectPolygon];
    const pointerId = e.pointerId ?? 1;
    dragRef.current = {
      pointerId,
      kind: 'vertex',
      vertexIndex: index,
      offsetX: localPt.x - vertexScreenX,
      offsetY: localPt.y - vertexScreenY,
      startPolygon: startPoly,
      hasMoved: false,
    };

    setActiveVertexIndex(index);
    polygonRef.current = startPoly;
    onDragStart?.(startPoly);

    try {
      svgRef.current?.setPointerCapture(pointerId);
    } catch {
      // Ignore if pointer capture fails
    }
  };

  const handleVectorPointerDown = (e: React.PointerEvent<SVGCircleElement>) => {
    e.stopPropagation();
    if (!onVectorChange || !vector) return;
    if (dragRef.current !== null || panRef.current !== null) return;

    const localPt = getLocalPoint(e.clientX, e.clientY);
    if (!localPt) return;

    const tipX = toScreenX(vector[0]);
    const tipY = toScreenY(vector[1]);
    const pointerId = e.pointerId ?? 1;

    dragRef.current = {
      pointerId,
      kind: 'vector',
      vertexIndex: -1,
      offsetX: localPt.x - tipX,
      offsetY: localPt.y - tipY,
      startPolygon: [...displayedObjectPolygon],
      hasMoved: false,
    };

    setIsDraggingVector(true);
    try {
      svgRef.current?.setPointerCapture(pointerId);
    } catch {
      // Ignore if pointer capture fails
    }
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    if (dragRef.current !== null || panRef.current !== null) return;
    if (pinchDistanceRef.current !== null) return;

    const localPt = getLocalPoint(e.clientX, e.clientY);
    if (!localPt) return;

    const pointerId = e.pointerId ?? 1;
    panRef.current = {
      pointerId,
      startLocalX: localPt.x,
      startLocalY: localPt.y,
      startPanX: panOffset.x,
      startPanY: panOffset.y,
      hasPanned: false,
    };

    try {
      svgRef.current?.setPointerCapture(pointerId);
    } catch {
      // Ignore if pointer capture fails
    }
  };

  const processPendingPointer = () => {
    if (!dragRef.current || !svgRef.current || !pendingPointerRef.current) return;

    const { kind, vertexIndex, offsetX, offsetY } = dragRef.current;
    const { clientX, clientY } = pendingPointerRef.current;
    const localPt = getLocalPoint(clientX, clientY);
    if (!localPt) return;

    const adjustedX = localPt.x - offsetX;
    const adjustedY = localPt.y - offsetY;
    const rawMathX = viewMinX + ((adjustedX - padding) / effectiveWidth) * rangeX;
    const rawMathY = viewMinY + ((height - adjustedY - padding) / effectiveHeight) * rangeY;
    const mathX = Math.max(viewMinX, Math.min(viewMaxX, gridSnap ? Math.round(rawMathX) : Math.round(rawMathX * 100) / 100));
    const mathY = Math.max(viewMinY, Math.min(viewMaxY, gridSnap ? Math.round(rawMathY) : Math.round(rawMathY * 100) / 100));

    if (kind === 'vector') {
      if (onVectorChange && (!vector || vector[0] !== mathX || vector[1] !== mathY)) {
        dragRef.current.hasMoved = true;
        onVectorChange([mathX, mathY]);
      }
      return;
    }

    const currentPoly = polygonRef.current;
    if (currentPoly[vertexIndex] && (currentPoly[vertexIndex].x !== mathX || currentPoly[vertexIndex].y !== mathY)) {
      dragRef.current.hasMoved = true;
      const updated = [...currentPoly];
      updated[vertexIndex] = { x: mathX, y: mathY };
      polygonRef.current = updated;
      if (onObjectChange) onObjectChange(updated);
      else setLocalObjectPolygon(updated);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragRef.current && e.pointerId === dragRef.current.pointerId) {
      pendingPointerRef.current = { clientX: e.clientX, clientY: e.clientY };

      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      processPendingPointer();
      pendingPointerRef.current = null;
      return;
    }

    if (panRef.current && e.pointerId === panRef.current.pointerId) {
      const localPt = getLocalPoint(e.clientX, e.clientY);
      if (!localPt) return;

      const dx = localPt.x - panRef.current.startLocalX;
      const dy = localPt.y - panRef.current.startLocalY;
      if (!panRef.current.hasPanned && Math.hypot(dx, dy) > 3) {
        panRef.current.hasPanned = true;
        setIsPanning(true);
      }

      if (panRef.current.hasPanned) {
        const nextPanX = panRef.current.startPanX - (dx / effectiveWidth) * rangeX;
        const nextPanY = panRef.current.startPanY + (dy / effectiveHeight) * rangeY;
        setPanOffset({
          x: Math.round(nextPanX * 1000) / 1000,
          y: Math.round(nextPanY * 1000) / 1000,
        });
      }
    }
  };

  const terminateDrag = (e: React.PointerEvent<SVGSVGElement>, isCancelled = false) => {
    if (panRef.current && e.pointerId === panRef.current.pointerId) {
      if (panRef.current.hasPanned && !isCancelled) {
        suppressNextClickRef.current = true;
      }
      panRef.current = null;
      setIsPanning(false);
    }

    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;

    if (!isCancelled) {
      pendingPointerRef.current = { clientX: e.clientX, clientY: e.clientY };
      processPendingPointer();
    }
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    const { kind, startPolygon, hasMoved } = drag;
    const finalPoly = polygonRef.current;
    dragRef.current = null;
    pendingPointerRef.current = null;
    setActiveVertexIndex(null);
    setIsDraggingVector(false);

    if (kind === 'vertex') {
      if (isCancelled) {
        polygonRef.current = startPolygon;
        if (onObjectChange) onObjectChange(startPolygon);
        else setLocalObjectPolygon(startPolygon);
        onDragCancel?.(startPolygon);
      } else {
        onDragEnd?.(finalPoly, startPolygon, hasMoved);
      }
    } else if (hasMoved && !isCancelled) {
      suppressNextClickRef.current = true;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => terminateDrag(e, false);
  const handlePointerCancel = (e: React.PointerEvent<SVGSVGElement>) => terminateDrag(e, true);
  const handleLostPointerCapture = (e: React.PointerEvent<SVGSVGElement>) => terminateDrag(e, false);

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    setZoom(value => Math.max(0.5, Math.min(4, Math.round(value * factor * 100) / 100)));
  };

  const handleTouchStart = (e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length >= 2) {
      dragRef.current = null;
      panRef.current = null;
      setIsPanning(false);
      setIsDraggingVector(false);
      pendingPointerRef.current = null;
      setActiveVertexIndex(null);
      const first = e.touches[0];
      const second = e.touches[1];
      pinchDistanceRef.current = Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length < 2) return;
    e.preventDefault();
    const first = e.touches[0];
    const second = e.touches[1];
    const nextDistance = Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);
    const previousDistance = pinchDistanceRef.current;
    if (previousDistance && nextDistance > 0) {
      setZoom(value => Math.max(0.5, Math.min(4, Math.round(value * (nextDistance / previousDistance) * 100) / 100)));
    }
    pinchDistanceRef.current = nextDistance;
  };

  const handleTouchEnd = (e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length < 2) pinchDistanceRef.current = null;
  };

  const handleGridClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    if (!onPlotPoint || dragRef.current) return;
    const localPt = getLocalPoint(e.clientX, e.clientY);
    if (!localPt) return;
    const rawX = viewMinX + ((localPt.x - padding) / effectiveWidth) * rangeX;
    const rawY = viewMinY + ((height - localPt.y - padding) / effectiveHeight) * rangeY;
    const x = Math.max(viewMinX, Math.min(viewMaxX, gridSnap ? Math.round(rawX) : Math.round(rawX * 100) / 100));
    const y = Math.max(viewMinY, Math.min(viewMaxY, gridSnap ? Math.round(rawY) : Math.round(rawY * 100) / 100));
    onPlotPoint({ x, y });
  };

  const handleResetView = () => {
    setZoom(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const isDefaultView = zoom === 1 && panOffset.x === 0 && panOffset.y === 0;
  const clampedAxisX = Math.max(padding, Math.min(width - padding, axisX));
  const clampedAxisY = Math.max(padding, Math.min(height - padding, axisY));
  const showQ1 = showQuadrants && viewMaxX > 0.25 && viewMaxY > 0.25 && (width - padding - clampedAxisX) > 26 && (clampedAxisY - padding) > 24;
  const showQ2 = showQuadrants && viewMinX < -0.25 && viewMaxY > 0.25 && (clampedAxisX - padding) > 26 && (clampedAxisY - padding) > 24;
  const showQ3 = showQuadrants && viewMinX < -0.25 && viewMinY < -0.25 && (clampedAxisX - padding) > 26 && (height - padding - clampedAxisY) > 24;
  const showQ4 = showQuadrants && viewMaxX > 0.25 && viewMinY < -0.25 && (width - padding - clampedAxisX) > 26 && (height - padding - clampedAxisY) > 24;

  const axisTickY = Math.max(padding + 10, Math.min(height - padding - 6, axisY + 12));
  const axisTickX = Math.max(padding + 16, Math.min(width - padding - 6, axisX - 6));

  const getPolygonCentroid = (poly: Polygon) => {
    if (!poly || poly.length === 0) return { x: 0, y: 0 };
    let sumX = 0;
    let sumY = 0;
    poly.forEach(p => {
      sumX += p.x;
      sumY += p.y;
    });
    return { x: sumX / poly.length, y: sumY / poly.length };
  };

  /**
   * Computes a clean outward label offset away from the polygon centroid
   * so vertex coordinates do not collide inside small shapes.
   */
  const getOutwardLabelPos = (pt: Point, poly: Polygon, dist = 16) => {
    const sx = toScreenX(pt.x);
    const sy = toScreenY(pt.y);
    if (poly.length <= 1) {
      return {
        x: Math.min(width - padding - 10, sx + 10),
        y: Math.max(padding + 14, sy - 10),
        anchor: (sx > width - padding - 75 ? 'end' : 'start') as 'start' | 'end' | 'middle',
      };
    }
    const c = getPolygonCentroid(poly);
    const dx = sx - toScreenX(c.x);
    const dy = sy - toScreenY(c.y);
    const len = Math.hypot(dx, dy);
    if (len < 1) {
      return { x: sx + 10, y: sy - 10, anchor: 'start' as const };
    }
    const ux = dx / len;
    const uy = dy / len;
    const tx = Math.max(padding + 18, Math.min(width - padding - 18, sx + ux * dist));
    const ty = Math.max(padding + 14, Math.min(height - padding - 10, sy + uy * dist));
    const anchor: 'start' | 'end' | 'middle' = ux > 0.35 ? 'start' : ux < -0.35 ? 'end' : 'middle';
    return { x: tx, y: ty, anchor };
  };

  const canShowObjectCentroidLabel = Boolean(
    objectLabel && displayedObjectPolygon.length >= 2
  );
  const canShowImageCentroidLabel = Boolean(
    imageLabel && imagePolygon && imagePolygon.length >= 2
  );

  const toggleBtnClass = (active: boolean) =>
    `px-2 py-1 rounded-lg border text-[10px] font-bold transition-colors cursor-pointer ${
      active
        ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary)]'
        : 'border-[var(--border)] bg-[var(--surface-hover)] text-[var(--muted)] hover:text-[var(--text)]'
    }`;

  const memoizedGridLines = useMemo(() => {
    const gridStroke = colorMode === 'dark' ? '#475569' : '#cbd5e1';
    const originStroke = colorMode === 'dark' ? '#cbd5e1' : '#334155';
    return Array.from({ length: gridLineCount }).map((_, i) => {
      const xValue = Math.round((firstGridValueX + i * gridStepX) * 10000) / 10000;
      const yValue = Math.round((firstGridValueY + i * gridStepY) * 10000) / 10000;
      const hasXLine = i < gridLineCountX;
      const hasYLine = i < gridLineCountY;
      const xIsOrigin = Math.abs(xValue) < 1e-7;
      const yIsOrigin = Math.abs(yValue) < 1e-7;
      const sx = padding + ((xValue - viewMinX) / rangeX) * effectiveWidth;
      const sy = height - (padding + ((yValue - viewMinY) / rangeY) * effectiveHeight);

      const drawX = hasXLine && ((xIsOrigin && showAxes) || (!xIsOrigin && showGridLines));
      const drawY = hasYLine && ((yIsOrigin && showAxes) || (!yIsOrigin && showGridLines));

      return (
        <g key={i}>
          {drawX && (
            <line
              x1={sx}
              y1={padding}
              x2={sx}
              y2={height - padding}
              stroke={xIsOrigin ? originStroke : gridStroke}
              strokeWidth={xIsOrigin ? 2.5 : 1.15}
            />
          )}
          {drawY && (
            <line
              x1={padding}
              y1={sy}
              x2={width - padding}
              y2={sy}
              stroke={yIsOrigin ? originStroke : gridStroke}
              strokeWidth={yIsOrigin ? 2.5 : 1.15}
            />
          )}
        </g>
      );
    });
  }, [
    colorMode, gridLineCount, firstGridValueX, firstGridValueY, gridStepX, gridStepY,
    gridLineCountX, gridLineCountY, viewMinX, rangeX, viewMinY, rangeY,
    effectiveWidth, effectiveHeight, width, height, showAxes, showGridLines,
  ]);

  const memoizedAxisLabels = useMemo(() => {
    if (!showGridNumbers || !showAxes) return null;
    const labelIntervalX = labelAllIntegers ? gridStepX : gridStepX * 2;
    const labelIntervalY = labelAllIntegers ? gridStepY : gridStepY * 2;
    const labelClass = `${labelAllIntegers ? 'text-[9px]' : 'text-[10px]'} fill-[var(--muted)] font-mono font-bold pointer-events-none select-none`;

    return Array.from({ length: gridLineCount }).map((_, i) => {
      const xValue = Math.round((firstGridValueX + i * gridStepX) * 10000) / 10000;
      const yValue = Math.round((firstGridValueY + i * gridStepY) * 10000) / 10000;
      const hasXLine = i < gridLineCountX;
      const hasYLine = i < gridLineCountY;
      const xIsOrigin = Math.abs(xValue) < 1e-7;
      const yIsOrigin = Math.abs(yValue) < 1e-7;
      const sx = padding + ((xValue - viewMinX) / rangeX) * effectiveWidth;
      const sy = height - (padding + ((yValue - viewMinY) / rangeY) * effectiveHeight);

      const shouldLabelX = hasXLine && !xIsOrigin && (
        Math.abs(xValue / labelIntervalX - Math.round(xValue / labelIntervalX)) < 1e-6
      );
      const shouldLabelY = hasYLine && !yIsOrigin && (
        Math.abs(yValue / labelIntervalY - Math.round(yValue / labelIntervalY)) < 1e-6
      );

      return (
        <g key={`lbl-${i}`}>
          {shouldLabelX && sx >= padding + 4 && sx <= width - padding - 4 && (
            <text
              data-testid={`x-axis-label-${Number(xValue.toFixed(2))}`}
              x={sx}
              y={axisTickY}
              textAnchor="middle"
              dominantBaseline="middle"
              paintOrder="stroke"
              stroke="var(--surface)"
              strokeWidth="4"
              className={labelClass}
            >
              {Number(xValue.toFixed(2))}
            </text>
          )}
          {shouldLabelY && sy >= padding + 4 && sy <= height - padding - 4 && (
            <text
              data-testid={`y-axis-label-${Number(yValue.toFixed(2))}`}
              x={axisTickX}
              y={sy + 1}
              textAnchor="end"
              dominantBaseline="middle"
              paintOrder="stroke"
              stroke="var(--surface)"
              strokeWidth="4"
              className={labelClass}
            >
              {Number(yValue.toFixed(2))}
            </text>
          )}
        </g>
      );
    });
  }, [
    showGridNumbers, showAxes, labelAllIntegers, gridStepX, gridStepY,
    gridLineCount, firstGridValueX, firstGridValueY, gridLineCountX, gridLineCountY,
    viewMinX, rangeX, viewMinY, rangeY, effectiveWidth, effectiveHeight,
    width, height, axisTickX, axisTickY,
  ]);

  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* Legend & Grid Controls */}
      <div className="w-full flex flex-wrap justify-between items-center mb-3 text-xs font-bold px-1 gap-2">
        <div className="flex items-center space-x-4">
          {displayedObjectPolygon.length > 0 && objectLabel && (
            <span className="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400">
              <span className="w-3 h-3 rounded-md bg-emerald-500 inline-block shadow-xs" />
              <span>{objectLabel}</span>
            </span>
          )}
          {imagePolygon && imagePolygon.length > 0 && imageLabel && (
            <span className="flex items-center space-x-1.5 text-rose-600 dark:text-rose-400">
              <span className="w-3 h-3 rounded-md bg-rose-500 inline-block shadow-xs" />
              <span>{imageLabel}</span>
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Graph controls">
          {vector && (
            <button
              type="button"
              onClick={() => setShowVector(value => !value)}
              aria-pressed={showVector}
              className={toggleBtnClass(showVector)}
            >
              {showVector ? 'Hide vector' : 'Show vector'}
            </button>
          )}
          {showDisplayToggles && (
            <>
              <button
                type="button"
                onClick={() => setShowGridLines(v => !v)}
                aria-pressed={showGridLines}
                title="Show or hide grid lines"
                className={toggleBtnClass(showGridLines)}
              >
                Grid
              </button>
              <button
                type="button"
                onClick={() => setShowAxes(v => !v)}
                aria-pressed={showAxes}
                title="Show or hide axes"
                className={toggleBtnClass(showAxes)}
              >
                Axes
              </button>
              <button
                type="button"
                onClick={() => setShowGridNumbers(v => !v)}
                aria-pressed={showGridNumbers}
                title="Show or hide axis numbers"
                className={toggleBtnClass(showGridNumbers)}
              >
                Numbers
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setLabelAllIntegers(value => !value)}
            aria-pressed={labelAllIntegers}
            title="Show numbers on every grid square or every two squares"
            className={toggleBtnClass(labelAllIntegers)}
          >
            1, 2, 3
          </button>
          <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] p-0.5">
            <button type="button" onClick={() => setZoom(value => Math.max(0.5, Math.round((value - 0.25) * 100) / 100))} disabled={zoom <= 0.5} aria-label="Zoom out" className="w-7 h-7 rounded-md text-[var(--text)] disabled:opacity-40 hover:bg-[var(--surface)] cursor-pointer">−</button>
            <span className="min-w-10 text-center text-[10px] text-[var(--muted)]" aria-live="polite">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom(value => Math.min(4, Math.round((value + 0.25) * 100) / 100))} disabled={zoom >= 4} aria-label="Zoom in" className="w-7 h-7 rounded-md text-[var(--text)] disabled:opacity-40 hover:bg-[var(--surface)] cursor-pointer">+</button>
            <button type="button" onClick={handleResetView} disabled={isDefaultView} aria-label="Reset view" className="px-2 h-7 rounded-md text-[10px] text-[var(--muted)] disabled:opacity-40 hover:bg-[var(--surface)] cursor-pointer">Reset</button>
          </div>
          <label className="sr-only" htmlFor={`graph-scale-${arrowId}`}>Axis scale</label>
          <select
            id={`graph-scale-${arrowId}`}
            value={scaleMode}
            onChange={event => setScaleMode(event.target.value as typeof scaleMode)}
            aria-label="Axis scale"
            title="Units per square on x-axis : y-axis"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-2 py-1.5 text-[10px] font-semibold text-[var(--text)] cursor-pointer"
          >
            <option value="1:1">Scale 1:1</option>
            <option value="2:1">Scale 2:1</option>
            <option value="1:2">Scale 1:2</option>
          </select>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="w-full max-w-[620px] rounded-3xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] shadow-sm relative" style={{ aspectRatio: `${width} / ${height}` }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onClick={handleGridClick}
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onLostPointerCapture={handleLostPointerCapture}
          className={`w-full h-full touch-none ${isPanning || activeVertexIndex !== null || isDraggingVector ? 'cursor-grabbing' : onPlotPoint ? 'cursor-crosshair' : 'cursor-grab'}`}
        >
          <defs>
            <clipPath id={`plot-clip-${arrowId}`}>
              <rect x={padding} y={padding} width={effectiveWidth} height={effectiveHeight} />
            </clipPath>
            {vector && showVector && (
              <marker id={`arrow-${arrowId}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0ea5e9" />
              </marker>
            )}
          </defs>

          {/* Clipped interior plot area */}
          <g clipPath={`url(#plot-clip-${arrowId})`}>
            {/* Grid lines & Principal axes */}
            {memoizedGridLines}

            {/* Four Quadrant Labels (ONLY when showQuadrants is true) */}
            {showQ1 && (
              <text data-testid="quadrant-label-I" x={width - padding - 12} y={padding + 18} textAnchor="end" paintOrder="stroke" stroke="var(--surface)" strokeWidth="4" className="text-xs fill-[var(--muted)] opacity-65 font-black select-none pointer-events-none">I</text>
            )}
            {showQ2 && (
              <text data-testid="quadrant-label-II" x={padding + 12} y={padding + 18} textAnchor="start" paintOrder="stroke" stroke="var(--surface)" strokeWidth="4" className="text-xs fill-[var(--muted)] opacity-65 font-black select-none pointer-events-none">II</text>
            )}
            {showQ3 && (
              <text data-testid="quadrant-label-III" x={padding + 12} y={height - padding - 10} textAnchor="start" paintOrder="stroke" stroke="var(--surface)" strokeWidth="4" className="text-xs fill-[var(--muted)] opacity-65 font-black select-none pointer-events-none">III</text>
            )}
            {showQ4 && (
              <text data-testid="quadrant-label-IV" x={width - padding - 12} y={height - padding - 10} textAnchor="end" paintOrder="stroke" stroke="var(--surface)" strokeWidth="4" className="text-xs fill-[var(--muted)] opacity-65 font-black select-none pointer-events-none">IV</text>
            )}

            {/* Construction rays between corresponding vertices */}
            {showConstructionRays && imagePolygon && displayedObjectPolygon.map((objPt, idx) => {
              const imgPt = imagePolygon[idx];
              if (!imgPt) return null;
              return (
                <line
                  key={`ray-${idx}`}
                  x1={toScreenX(objPt.x)}
                  y1={toScreenY(objPt.y)}
                  x2={toScreenX(imgPt.x)}
                  y2={toScreenY(imgPt.y)}
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                  strokeWidth="1.5"
                />
              );
            })}

            {/* Mirror Line */}
            {mirrorLine && (() => {
              if (mirrorLine.type === 'axis' && mirrorLine.name === 'y-axis') {
                return <line x1={toScreenX(0)} y1={padding} x2={toScreenX(0)} y2={height - padding} stroke="#f59e0b" strokeWidth="3" strokeDasharray="6 4" />;
              }
              if (mirrorLine.type === 'axis' && mirrorLine.name === 'x-axis') {
                return <line x1={padding} y1={toScreenY(0)} x2={width - padding} y2={toScreenY(0)} stroke="#f59e0b" strokeWidth="3" strokeDasharray="6 4" />;
              }
              if (mirrorLine.type === 'horizontal' && mirrorLine.value !== undefined) {
                return <line x1={padding} y1={toScreenY(mirrorLine.value)} x2={width - padding} y2={toScreenY(mirrorLine.value)} stroke="#f59e0b" strokeWidth="3" strokeDasharray="6 4" />;
              }
              if (mirrorLine.type === 'vertical' && mirrorLine.value !== undefined) {
                return <line x1={toScreenX(mirrorLine.value)} y1={padding} x2={toScreenX(mirrorLine.value)} y2={height - padding} stroke="#f59e0b" strokeWidth="3" strokeDasharray="6 4" />;
              }
              if (mirrorLine.type === 'diagonal') {
                const isNeg = mirrorLine.name?.includes('-x');
                return (
                  <line
                    x1={toScreenX(isNeg ? Math.max(viewMinX, -viewMaxY) : Math.max(viewMinX, viewMinY))}
                    y1={toScreenY(isNeg ? -Math.max(viewMinX, -viewMaxY) : Math.max(viewMinX, viewMinY))}
                    x2={toScreenX(isNeg ? Math.min(viewMaxX, -viewMinY) : Math.min(viewMaxX, viewMaxY))}
                    y2={toScreenY(isNeg ? -Math.min(viewMaxX, -viewMinY) : Math.min(viewMaxX, viewMaxY))}
                    stroke="#f59e0b"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />
                );
              }
              if (mirrorLine.type === 'general' && mirrorLine.p1 && mirrorLine.p2) {
                return (
                  <line
                    x1={toScreenX(mirrorLine.p1.x)}
                    y1={toScreenY(mirrorLine.p1.y)}
                    x2={toScreenX(mirrorLine.p2.x)}
                    y2={toScreenY(mirrorLine.p2.y)}
                    stroke="#f59e0b"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />
                );
              }
              return null;
            })()}

            {/* Custom overlay slot */}
            {extraSvgContent?.({ toScreenX, toScreenY, viewMinX, viewMaxX, viewMinY, viewMaxY })}

            {/* Centre Point (Rotation or Enlargement) */}
            {centrePoint && (
              <g>
                <circle
                  cx={toScreenX(centrePoint.x)}
                  cy={toScreenY(centrePoint.y)}
                  r="6.5"
                  fill="#8b5cf6"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                />
                <text
                  x={toScreenX(centrePoint.x) + 10}
                  y={toScreenY(centrePoint.y) - 8}
                  paintOrder="stroke"
                  stroke="var(--surface)"
                  strokeWidth="4"
                  className="text-xs fill-violet-600 dark:fill-violet-400 font-bold pointer-events-none select-none"
                >
                  {/\(\s*-?\d/.test(centreLabel)
                    ? centreLabel
                    : `${centreLabel} (${centrePoint.x}, ${centrePoint.y})`}
                </text>
              </g>
            )}

            {/* Translation Vector Arrow (draggable tip when onVectorChange is provided) */}
            {vector && showVector && (
              <g>
                <line
                  x1={toScreenX(0)}
                  y1={toScreenY(0)}
                  x2={toScreenX(vector[0])}
                  y2={toScreenY(vector[1])}
                  stroke="#0ea5e9"
                  strokeWidth="3.5"
                  markerEnd={`url(#arrow-${arrowId})`}
                />
                {(() => {
                  const mx = (toScreenX(0) + toScreenX(vector[0])) / 2;
                  const my = (toScreenY(0) + toScreenY(vector[1])) / 2 - 24;
                  const vxStr = String(vector[0]);
                  const vyStr = String(vector[1]);
                  const maxLen = Math.max(vxStr.length, vyStr.length);
                  const halfW = Math.max(13, maxLen * 4.5 + 5);
                  return (
                    <g transform={`translate(${mx}, ${my})`} className="pointer-events-none select-none">
                      <rect
                        x={-halfW - 3}
                        y={-15}
                        width={(halfW + 3) * 2}
                        height={30}
                        rx={6}
                        fill="var(--surface)"
                        fillOpacity="0.92"
                        stroke="#0ea5e9"
                        strokeWidth="1.2"
                      />
                      <path
                        d={`M ${-halfW + 4} -11 C ${-halfW - 1} -5, ${-halfW - 1} 5, ${-halfW + 4} 11`}
                        fill="none"
                        stroke="#0284c7"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <path
                        d={`M ${halfW - 4} -11 C ${halfW + 1} -5, ${halfW + 1} 5, ${halfW - 4} 11`}
                        fill="none"
                        stroke="#0284c7"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <text
                        x={0}
                        y={-2}
                        textAnchor="middle"
                        className="text-[10px] font-black fill-sky-600 dark:fill-sky-400"
                      >
                        {vxStr}
                      </text>
                      <text
                        x={0}
                        y={10}
                        textAnchor="middle"
                        className="text-[10px] font-black fill-sky-600 dark:fill-sky-400"
                      >
                        {vyStr}
                      </text>
                    </g>
                  );
                })()}
                {onVectorChange && (
                  <>
                    <circle
                      data-testid="vector-tip-grab"
                      cx={toScreenX(vector[0])}
                      cy={toScreenY(vector[1])}
                      r="16"
                      fill="transparent"
                      className="cursor-grab active:cursor-grabbing"
                      onPointerDown={handleVectorPointerDown}
                    />
                    <circle
                      cx={toScreenX(vector[0])}
                      cy={toScreenY(vector[1])}
                      r={isDraggingVector ? '8.5' : '6.5'}
                      fill="#0ea5e9"
                      stroke="#ffffff"
                      strokeWidth="2"
                      className="pointer-events-none"
                    />
                  </>
                )}
              </g>
            )}

            {/* Image Polygon (Rose) */}
            {imagePolygon && imagePolygon.length > 0 && (
              <g>
                <polygon
                  points={imagePolygon.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                  fill="rgba(244, 63, 94, 0.16)"
                  stroke="#f43f5e"
                  strokeWidth="2.5"
                  strokeDasharray="5 3"
                />
                {canShowImageCentroidLabel && (
                  <text
                    x={toScreenX(getPolygonCentroid(imagePolygon).x)}
                    y={toScreenY(getPolygonCentroid(imagePolygon).y)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    paintOrder="stroke"
                    stroke="var(--surface)"
                    strokeWidth="4"
                    className="text-[11px] font-black fill-rose-700 dark:fill-rose-300 select-none pointer-events-none"
                  >
                    {imageLabel}
                  </text>
                )}
                {imagePolygon.map((p, idx) => {
                  const labels = imageVertexLabels ?? ['A′', 'B′', 'C′', 'D′', 'E′', 'F′'];
                  const pos = getOutwardLabelPos(p, imagePolygon, 15);
                  return (
                    <g key={`img-pt-${idx}`}>
                      <circle cx={toScreenX(p.x)} cy={toScreenY(p.y)} r="5" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.5" />
                      <text
                        x={pos.x}
                        y={pos.y}
                        textAnchor={pos.anchor}
                        dominantBaseline="middle"
                        paintOrder="stroke"
                        stroke="var(--surface)"
                        strokeWidth="4"
                        className="text-[11px] font-black fill-rose-600 dark:fill-rose-400 select-none pointer-events-none"
                      >
                        {labels[idx] || `P${idx}'`}{showImageCoordinates ? ` (${p.x}, ${p.y})` : ''}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* Object Polygon (Emerald) */}
            {displayedObjectPolygon && displayedObjectPolygon.length > 0 && (
              <g>
                <polygon
                  points={displayedObjectPolygon.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                  fill="rgba(16, 185, 129, 0.2)"
                  stroke="#10b981"
                  strokeWidth="2.5"
                />
                {canShowObjectCentroidLabel && (
                  <text
                    x={toScreenX(getPolygonCentroid(displayedObjectPolygon).x)}
                    y={toScreenY(getPolygonCentroid(displayedObjectPolygon).y)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    paintOrder="stroke"
                    stroke="var(--surface)"
                    strokeWidth="4"
                    className="text-[11px] font-black fill-emerald-700 dark:fill-emerald-300 select-none pointer-events-none"
                  >
                    {objectLabel}
                  </text>
                )}
                {displayedObjectPolygon.map((p, idx) => {
                  const labels = objectVertexLabels ?? ['A', 'B', 'C', 'D', 'E', 'F'];
                  const isDragging = interactive && activeVertexIndex === idx;
                  const pos = getOutwardLabelPos(p, displayedObjectPolygon, 16);
                  return (
                    <g key={`obj-pt-${idx}`}>
                      {interactive && (
                        <circle
                          data-testid={`vertex-grab-${idx}`}
                          cx={toScreenX(p.x)}
                          cy={toScreenY(p.y)}
                          r="16"
                          fill="transparent"
                          className="cursor-grab active:cursor-grabbing"
                          onPointerDown={(e) => handlePointerDown(idx, e)}
                        />
                      )}
                      <circle
                        cx={toScreenX(p.x)}
                        cy={toScreenY(p.y)}
                        r={interactive ? (isDragging ? '9' : '7.5') : '5.5'}
                        fill="#10b981"
                        stroke="#ffffff"
                        strokeWidth={isDragging ? '3' : '2'}
                        className={interactive ? 'cursor-grab active:cursor-grabbing pointer-events-none' : ''}
                      />
                      <text
                        x={pos.x}
                        y={pos.y}
                        textAnchor={pos.anchor}
                        dominantBaseline="middle"
                        paintOrder="stroke"
                        stroke="var(--surface)"
                        strokeWidth="4"
                        className="text-[11px] font-black fill-emerald-600 dark:fill-emerald-400 select-none pointer-events-none"
                      >
                        {labels[idx] || `P${idx}`}{showObjectCoordinates ? ` (${p.x}, ${p.y})` : ''}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}
          </g>

          {/* Axis Labels */}
          {memoizedAxisLabels}

          {/* Origin Indicator */}
          {showGridNumbers && showAxes && axisX >= padding && axisX <= width - padding && axisY >= padding && axisY <= height - padding && (
            <text x={axisX - 6} y={axisY + 12} textAnchor="end" className="text-[10px] fill-[var(--muted)] font-mono font-bold pointer-events-none select-none" paintOrder="stroke" stroke="var(--surface)" strokeWidth="4">0</text>
          )}
        </svg>
      </div>

      <span className="text-[11px] text-[var(--muted)] font-semibold mt-2.5 text-center">
        {interactive && onVectorChange && showVector
          ? 'Drag vertices or the blue vector arrow tip, or drag the grid background to pan.'
          : interactive
            ? 'Drag vertices to move the shape, or drag the grid background to pan the view.'
            : onPlotPoint
              ? 'Click intersections to plot points, or drag the grid background to pan the view.'
              : 'Drag the grid background to pan, or scroll/pinch to zoom.'}
      </span>
    </div>
  );
};
