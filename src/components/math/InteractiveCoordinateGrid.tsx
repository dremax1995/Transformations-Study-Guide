/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useId } from 'react';
import { Point, Polygon } from '../../engine/mathEngine';
import { useTheme } from '../../context/ThemeContext';

interface DragState {
  pointerId: number;
  vertexIndex: number;
  offsetX: number;
  offsetY: number;
  startPolygon: Polygon;
  hasMoved: boolean;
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
  onPlotPoint?: (point: Point) => void;
  mirrorLine?: { type: 'axis' | 'horizontal' | 'vertical' | 'general' | 'diagonal'; value?: number; p1?: Point; p2?: Point; name?: string };
  centrePoint?: Point;
  centreLabel?: string;
  vector?: [number, number];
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
}

export const InteractiveCoordinateGrid: React.FC<InteractiveCoordinateGridProps> = ({
  objectPolygon = [],
  imagePolygon,
  objectLabel = 'Object',
  imageLabel = 'Image',
  objectVertexLabels,
  imageVertexLabels,
  showObjectCoordinates = true,
  showImageCoordinates = true,
  onPlotPoint,
  mirrorLine,
  centrePoint,
  centreLabel = 'Centre (h, k)',
  vector,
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
}) => {
  const { colorMode } = useTheme();
  const [activeVertexIndex, setActiveVertexIndex] = useState<number | null>(null);
  const [localObjectPolygon, setLocalObjectPolygon] = useState<Polygon>(objectPolygon);
  const displayedObjectPolygon = onObjectChange ? objectPolygon : localObjectPolygon;
  const [zoom, setZoom] = useState(1);
  const [aspectMode, setAspectMode] = useState<'1:1' | '2:1' | '1:2' | 'auto'>('1:1');
  const [showVector, setShowVector] = useState(false);
  const arrowId = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement>(null);

  const dragRef = useRef<DragState | null>(null);
  const pinchDistanceRef = useRef<number | null>(null);
  const pendingPointerRef = useRef<{ clientX: number; clientY: number } | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const polygonRef = useRef<Polygon>(objectPolygon);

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

  // Keep the same coordinate scale on both axes while allowing different canvas shapes.
  const baseCentre = (gridMin + gridMax) / 2;
  const aspectRatio = aspectMode === '2:1' ? 2 : aspectMode === '1:2' ? 0.5 : aspectMode === 'auto' ? width / height : 1;
  const baseRange = (gridMax - gridMin) / zoom;
  const rangeX = baseRange * Math.max(1, aspectRatio);
  const rangeY = baseRange * Math.max(1, 1 / aspectRatio);
  const viewMinX = baseCentre - rangeX / 2;
  const viewMaxX = baseCentre + rangeX / 2;
  const viewMinY = baseCentre - rangeY / 2;
  const viewMaxY = baseCentre + rangeY / 2;
  const gridStepX = Math.pow(2, Math.floor(Math.log2(Math.max(rangeX / 12, 0.125))));
  const gridStepY = Math.pow(2, Math.floor(Math.log2(Math.max(rangeY / 12, 0.125))));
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
      } catch (err) {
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
    if (!interactive) return;
    if (dragRef.current !== null) return; // Prevent multi-pointer interference

    const localPt = getLocalPoint(e.clientX, e.clientY);
    if (!localPt) return;

    const vertex = displayedObjectPolygon[index];
    const vertexScreenX = toScreenX(vertex.x);
    const vertexScreenY = toScreenY(vertex.y);

    const startPoly = [...displayedObjectPolygon];
    const pointerId = e.pointerId ?? 1;
    dragRef.current = {
      pointerId,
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
    } catch (err) {
      // Ignore if pointer capture fails
    }
  };

  const processPendingPointer = () => {
    if (!dragRef.current || !svgRef.current || !pendingPointerRef.current) return;

    const { vertexIndex, offsetX, offsetY } = dragRef.current;
    const { clientX, clientY } = pendingPointerRef.current;
    const localPt = getLocalPoint(clientX, clientY);
    if (!localPt) return;

    const adjustedX = localPt.x - offsetX;
    const adjustedY = localPt.y - offsetY;
    const rawMathX = viewMinX + ((adjustedX - padding) / effectiveWidth) * rangeX;
    const rawMathY = viewMinY + ((height - adjustedY - padding) / effectiveHeight) * rangeY;
    const mathX = Math.max(viewMinX, Math.min(viewMaxX, gridSnap ? Math.round(rawMathX) : Math.round(rawMathX * 100) / 100));
    const mathY = Math.max(viewMinY, Math.min(viewMaxY, gridSnap ? Math.round(rawMathY) : Math.round(rawMathY * 100) / 100));

    const currentPoly = polygonRef.current;
    if (currentPoly[vertexIndex].x !== mathX || currentPoly[vertexIndex].y !== mathY) {
      dragRef.current.hasMoved = true;
      const updated = [...currentPoly];
      updated[vertexIndex] = { x: mathX, y: mathY };
      polygonRef.current = updated;
      if (onObjectChange) onObjectChange(updated);
      else setLocalObjectPolygon(updated);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive || !dragRef.current || e.pointerId !== dragRef.current.pointerId) return;
    pendingPointerRef.current = { clientX: e.clientX, clientY: e.clientY };

    // Apply each pointer event immediately so the vertex tracks the pointer in real time.
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    processPendingPointer();
    pendingPointerRef.current = null;
  };

  const terminateDrag = (e: React.PointerEvent<SVGSVGElement>, isCancelled = false) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;

    if (!isCancelled) {
      // Pointer-up may arrive before the scheduled animation frame; commit its final position.
      pendingPointerRef.current = { clientX: e.clientX, clientY: e.clientY };
      processPendingPointer();
    }
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    const { startPolygon, hasMoved } = drag;
    const finalPoly = polygonRef.current;
    dragRef.current = null;
    pendingPointerRef.current = null;
    setActiveVertexIndex(null);

    if (isCancelled) {
      polygonRef.current = startPolygon;
      if (onObjectChange) onObjectChange(startPolygon);
      else setLocalObjectPolygon(startPolygon);
      onDragCancel?.(startPolygon);
    } else {
      onDragEnd?.(finalPoly, startPolygon, hasMoved);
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
    if (!onPlotPoint || dragRef.current) return;
    const target = e.target as SVGElement;
    if (target.closest('circle, polygon, text, path')) return;
    const localPt = getLocalPoint(e.clientX, e.clientY);
    if (!localPt) return;
    const rawX = viewMinX + ((localPt.x - padding) / effectiveWidth) * rangeX;
    const rawY = viewMinY + ((height - localPt.y - padding) / effectiveHeight) * rangeY;
    const x = Math.max(viewMinX, Math.min(viewMaxX, gridSnap ? Math.round(rawX) : Math.round(rawX * 100) / 100));
    const y = Math.max(viewMinY, Math.min(viewMaxY, gridSnap ? Math.round(rawY) : Math.round(rawY * 100) / 100));
    onPlotPoint({ x, y });
  };


  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* Legend & Grid Info */}
      <div className="w-full flex flex-wrap justify-between items-center mb-3 text-xs font-bold px-1 gap-2">
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400">
            <span className="w-3 h-3 rounded-md bg-emerald-500 inline-block shadow-xs" />
            <span>{objectLabel}</span>
          </span>
          {imagePolygon && (
            <span className="flex items-center space-x-1.5 text-rose-600 dark:text-rose-400">
              <span className="w-3 h-3 rounded-md bg-rose-500 inline-block shadow-xs" />
              <span>{imageLabel}</span>
            </span>
          )}
        </div>
        <div className="flex items-center gap-2" aria-label="Graph controls">
          {vector && (
            <button type="button" onClick={() => setShowVector(value => !value)} aria-pressed={showVector} className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)] text-[11px] font-semibold hover:border-[var(--primary)]">
              {showVector ? 'Hide vector' : 'Show vector'}
            </button>
          )}
          <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] p-0.5">
            <button type="button" onClick={() => setZoom(value => Math.max(0.5, Math.round((value - 0.25) * 100) / 100))} disabled={zoom <= 0.5} aria-label="Zoom out" className="w-7 h-7 rounded-md text-[var(--text)] disabled:opacity-40 hover:bg-[var(--surface)]">−</button>
            <span className="min-w-10 text-center text-[10px] text-[var(--muted)]" aria-live="polite">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom(value => Math.min(4, Math.round((value + 0.25) * 100) / 100))} disabled={zoom >= 4} aria-label="Zoom in" className="w-7 h-7 rounded-md text-[var(--text)] disabled:opacity-40 hover:bg-[var(--surface)]">+</button>
            <button type="button" onClick={() => setZoom(1)} disabled={zoom === 1} aria-label="Reset zoom" className="px-2 h-7 rounded-md text-[10px] text-[var(--muted)] disabled:opacity-40 hover:bg-[var(--surface)]">Reset</button>
          </div>
          <label className="sr-only" htmlFor={`graph-aspect-${arrowId}`}>Graph shape</label>
          <select id={`graph-aspect-${arrowId}`} value={aspectMode} onChange={event => setAspectMode(event.target.value as typeof aspectMode)} aria-label="Graph shape" className="rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-2 py-1.5 text-[10px] font-semibold text-[var(--text)]">
            <option value="1:1">1:1</option>
            <option value="2:1">2:1</option>
            <option value="1:2">1:2</option>
            <option value="auto">Auto</option>
          </select>
        </div>
      </div>

      {/* SVG Canvas with viewBox for fluid responsiveness */}
      <div className="w-full max-w-[620px] rounded-3xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] shadow-sm relative" style={{ aspectRatio: aspectMode === '2:1' ? '2 / 1' : aspectMode === '1:2' ? '1 / 2' : aspectMode === 'auto' ? `${width} / ${height}` : '1 / 1' }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onClick={handleGridClick}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onLostPointerCapture={handleLostPointerCapture}
          className="w-full h-full touch-none cursor-crosshair"
        >
          {/* Grid lines */}
          {Array.from({ length: gridLineCount }).map((_, i) => {
            const xValue = firstGridValueX + i * gridStepX;
            const yValue = firstGridValueY + i * gridStepY;
            const hasXLine = i < gridLineCountX;
            const hasYLine = i < gridLineCountY;
            const xIsOrigin = xValue === 0;
            const yIsOrigin = yValue === 0;
            const sx = toScreenX(xValue);
            const sy = toScreenY(yValue);
            const shouldLabelX = !xIsOrigin && Math.abs(xValue / Math.max(2, gridStepX * 2) - Math.round(xValue / Math.max(2, gridStepX * 2))) < 1e-7;
            const shouldLabelY = !yIsOrigin && Math.abs(yValue / Math.max(2, gridStepY * 2) - Math.round(yValue / Math.max(2, gridStepY * 2))) < 1e-7;

            return (
              <g key={i}>
                {hasXLine && <line x1={sx} y1={padding} x2={sx} y2={height - padding} stroke={xIsOrigin ? (colorMode === 'dark' ? '#cbd5e1' : '#334155') : (colorMode === 'dark' ? '#475569' : '#cbd5e1')} strokeWidth={xIsOrigin ? 2.5 : 1.25} />}
                {hasYLine && <line x1={padding} y1={sy} x2={width - padding} y2={sy} stroke={yIsOrigin ? (colorMode === 'dark' ? '#cbd5e1' : '#334155') : (colorMode === 'dark' ? '#475569' : '#cbd5e1')} strokeWidth={yIsOrigin ? 2.5 : 1} />}
                {shouldLabelX && axisY >= padding && axisY <= height - padding && <text x={sx} y={axisY + 4} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke="var(--surface)" strokeWidth="4" className="text-[10px] fill-[var(--muted)] font-mono font-bold pointer-events-none">{Number(xValue.toFixed(2))}</text>}
                {shouldLabelY && axisX >= padding && axisX <= width - padding && <text x={axisX - 3} y={sy + 4} textAnchor="end" dominantBaseline="middle" paintOrder="stroke" stroke="var(--surface)" strokeWidth="4" className="text-[10px] fill-[var(--muted)] font-mono font-bold pointer-events-none">{Number(yValue.toFixed(2))}</text>}
              </g>
            );
          })}

          {/* Origin Indicator */}
          {axisX >= padding && axisX <= width - padding && axisY >= padding && axisY <= height - padding && <text x={axisX - 5} y={axisY + 12} className="text-[10px] fill-[var(--muted)] font-mono font-bold" paintOrder="stroke" stroke="var(--surface)" strokeWidth="4">0</text>}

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
          {mirrorLine && (
            (() => {
              if (mirrorLine.type === 'axis' && mirrorLine.name === 'y-axis') {
                return (
                  <line
                    x1={toScreenX(0)}
                    y1={padding}
                    x2={toScreenX(0)}
                    y2={height - padding}
                    stroke="#f59e0b"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />
                );
              }
              if (mirrorLine.type === 'axis' && mirrorLine.name === 'x-axis') {
                return (
                  <line
                    x1={padding}
                    y1={toScreenY(0)}
                    x2={width - padding}
                    y2={toScreenY(0)}
                    stroke="#f59e0b"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />
                );
              }
              if (mirrorLine.type === 'horizontal' && mirrorLine.value !== undefined) {
                return (
                  <line
                    x1={padding}
                    y1={toScreenY(mirrorLine.value)}
                    x2={width - padding}
                    y2={toScreenY(mirrorLine.value)}
                    stroke="#f59e0b"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />
                );
              }
              if (mirrorLine.type === 'vertical' && mirrorLine.value !== undefined) {
                return (
                  <line
                    x1={toScreenX(mirrorLine.value)}
                    y1={padding}
                    x2={toScreenX(mirrorLine.value)}
                    y2={height - padding}
                    stroke="#f59e0b"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />
                );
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
            })()
          )}

          {/* Centre Point (Rotation or Enlargement) */}
          {centrePoint && (
            <g>
              <circle
                cx={toScreenX(centrePoint.x)}
                cy={toScreenY(centrePoint.y)}
                r="7"
                fill="#8b5cf6"
                stroke="#ffffff"
                strokeWidth="2.5"
                className="shadow-md"
              />
              <text
                x={toScreenX(centrePoint.x) + 10}
                y={toScreenY(centrePoint.y) - 6}
                className="text-xs fill-violet-600 dark:fill-violet-400 font-bold"
              >
                {centreLabel} ({centrePoint.x}, {centrePoint.y})
              </text>
            </g>
          )}

          {/* Translation Vector Arrow */}
          {vector && showVector && (
            <g>
              <defs>
                <marker id={`arrow-${arrowId}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
                </marker>
              </defs>
              <line
                x1={toScreenX(0)}
                y1={toScreenY(0)}
                x2={toScreenX(vector[0])}
                y2={toScreenY(vector[1])}
                stroke="#10b981"
                strokeWidth="3.5"
                markerEnd={`url(#arrow-${arrowId})`}
              />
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
              {imagePolygon.map((p, idx) => {
                const labels = imageVertexLabels ?? ['A′', 'B′', 'C′', 'D′', 'E′', 'F′'];
                return (
                  <g key={`img-pt-${idx}`}>
                    <circle
                      cx={toScreenX(p.x)}
                      cy={toScreenY(p.y)}
                      r="5"
                      fill="#f43f5e"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text
                      x={toScreenX(p.x) + 8}
                      y={toScreenY(p.y) - 8}
                      className="text-xs font-black fill-rose-600 dark:fill-rose-400"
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
              {displayedObjectPolygon.map((p, idx) => {
                const labels = objectVertexLabels ?? ['A', 'B', 'C', 'D', 'E', 'F'];
                const isDragging = interactive && activeVertexIndex === idx;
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
                      x={toScreenX(p.x) + 10}
                      y={toScreenY(p.y) - 8}
                      className="text-xs font-black fill-emerald-600 dark:fill-emerald-400 select-none pointer-events-none"
                    >
                      {labels[idx] || `P${idx}`}{showObjectCoordinates ? ` (${p.x}, ${p.y})` : ''}
                    </text>
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      </div>

      {interactive && (
        <span className="text-[11px] text-[var(--muted)] font-semibold mt-2.5">
          💡 Drag vertices directly on the grid to observe live coordinate calculations.
        </span>
      )}
    </div>
  );
};
