/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Polygon, applyPipeline, TransformationStep, Point } from '../../engine/mathEngine';
import { InteractiveCoordinateGrid } from '../math/InteractiveCoordinateGrid';
import { SignedNumberInput } from '../common/SignedNumberInput';
import { 
  RotateCcw, Undo2, Magnet, Pencil, Trash2,
  Move, FlipHorizontal, RotateCw, Maximize, Check, 
  Compass
} from 'lucide-react';

export const InteractiveLab: React.FC = () => {
  // Shape state and history for undo
  const [objectPoly, setObjectPoly] = useState<Polygon>([
    { x: 1, y: 1 },
    { x: 4, y: 1 },
    { x: 1, y: 4 }
  ]);
  const [history, setHistory] = useState<Polygon[]>([]);

  // Toolbar & View Settings
  const [viewMode, setViewMode] = useState<'both' | 'object' | 'image'>('both');
  const [shapePreset, setShapePreset] = useState<'triangle' | 'lshape' | 'quad' | 'custom'>('triangle');
  const [isDrawingCustom, setIsDrawingCustom] = useState(false);
  const [customVertices, setCustomVertices] = useState<Polygon>([]);
  const [transformType, setTransformType] = useState<'translate' | 'reflect' | 'rotate' | 'enlarge'>('translate');
  const [showRays, setShowRays] = useState(true);
  const [showCoordinates] = useState(true);
  const [gridSnap, setGridSnap] = useState(true);

  // Translation vector
  const [vecX, setVecX] = useState<number>(3);
  const [vecY, setVecY] = useState<number>(2);
  const [vecXDraft, setVecXDraft] = useState('3');
  const [vecYDraft, setVecYDraft] = useState('2');

  // Reflection line
  const [reflectionMode, setReflectionMode] = useState<'x-axis' | 'y-axis' | 'y=x' | 'y=-x' | 'horizontal' | 'vertical'>('y-axis');
  const [refValue, setRefValue] = useState<number>(0);

  // Rotation details
  const [rotAngle, setRotAngle] = useState<number>(90);
  const [rotCentre, setRotCentre] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Enlargement details
  const [scaleFactor, setScaleFactor] = useState<number>(2);
  const [enlCentre, setEnlCentre] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleDragStart = (startPoly: Polygon) => {
    // Drag started with startPoly
  };

  const handleDragEnd = (finalPoly: Polygon, startPoly: Polygon, moved: boolean) => {
    if (moved) {
      setHistory(prev => [...prev.slice(-10), startPoly]);
    }
    setObjectPoly(finalPoly);
  };

  const handleDragCancel = (startPoly: Polygon) => {
    setObjectPoly(startPoly);
  };

  const handleObjectChange = (newPoly: Polygon) => {
    if (gridSnap) {
      setObjectPoly(newPoly.map(pt => ({ x: Math.round(pt.x), y: Math.round(pt.y) })));
    } else {
      setObjectPoly(newPoly);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory(h => h.slice(0, -1));
    setObjectPoly(prev);
  };

  const handlePresetChange = (preset: 'triangle' | 'lshape' | 'quad' | 'custom') => {
    setHistory(prev => [...prev.slice(-10), objectPoly]);
    setShapePreset(preset);
    if (preset === 'custom') {
      setCustomVertices([]);
      setIsDrawingCustom(true);
      return;
    }
    setIsDrawingCustom(false);
    setCustomVertices([]);
    if (preset === 'triangle') {
      setObjectPoly([{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 1, y: 4 }]);
    } else if (preset === 'lshape') {
      setObjectPoly([{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 3, y: 2 }, { x: 2, y: 2 }, { x: 2, y: 4 }, { x: 1, y: 4 }]);
    } else {
      setObjectPoly([{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 5, y: 3 }, { x: 2, y: 3 }]);
    }
  };

  const handlePlotCustomVertex = (pt: Point) => {
    if (!isDrawingCustom) return;
    setCustomVertices(prev => {
      if (prev.length >= 8) return prev;
      if (prev.some(p => p.x === pt.x && p.y === pt.y)) return prev;
      return [...prev, pt];
    });
  };

  const handleFinishCustomShape = () => {
    if (customVertices.length < 3) return;
    setHistory(prev => [...prev.slice(-10), objectPoly]);
    setObjectPoly(customVertices);
    setIsDrawingCustom(false);
  };

  const handleVectorChange = ([vx, vy]: [number, number]) => {
    const clampedX = Math.max(-10, Math.min(10, vx));
    const clampedY = Math.max(-10, Math.min(10, vy));
    setVecX(clampedX);
    setVecY(clampedY);
    setVecXDraft(String(clampedX));
    setVecYDraft(String(clampedY));
  };

  const handleReset = () => {
    setHistory(prev => [...prev.slice(-10), objectPoly]);
    setIsDrawingCustom(false);
    setCustomVertices([]);
    if (shapePreset === 'custom') {
      setShapePreset('triangle');
      setObjectPoly([{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 1, y: 4 }]);
    } else {
      handlePresetChange(shapePreset);
    }
    setVecX(3);
    setVecY(2);
    setVecXDraft('3');
    setVecYDraft('2');
    setReflectionMode('y-axis');
    setRefValue(0);
    setRotAngle(90);
    setRotCentre({ x: 0, y: 0 });
    setScaleFactor(2);
    setEnlCentre({ x: 0, y: 0 });
  };

  // Build active transformation steps
  const getActiveSteps = (): TransformationStep[] => {
    switch (transformType) {
      case 'translate':
        return [{ type: 'translate', vector: [vecX, vecY] }];
      case 'reflect':
        if (reflectionMode === 'horizontal') return [{ type: 'reflect', axis: { type: 'horizontal', y: refValue } }];
        if (reflectionMode === 'vertical') return [{ type: 'reflect', axis: { type: 'vertical', x: refValue } }];
        return [{ type: 'reflect', axis: reflectionMode }];
      case 'rotate':
        return [{ type: 'rotate', angle: rotAngle, centre: rotCentre }];
      case 'enlarge':
        return [{ type: 'enlarge', scaleFactor, centre: enlCentre }];
    }
  };

  const fullImagePoly = applyPipeline(objectPoly, getActiveSteps());
    // Determine mirror line for grid display
  const getGridMirrorLine = () => {
    if (transformType !== 'reflect') return undefined;
    if (reflectionMode === 'horizontal') return { type: 'horizontal' as const, value: refValue };
    if (reflectionMode === 'vertical') return { type: 'vertical' as const, value: refValue };
    if (reflectionMode === 'y-axis') return { type: 'axis' as const, name: 'y-axis' };
    if (reflectionMode === 'x-axis') return { type: 'axis' as const, name: 'x-axis' };
    if (reflectionMode === 'y=x') return { type: 'diagonal' as const, name: 'y = x' };
    if (reflectionMode === 'y=-x') return { type: 'diagonal' as const, name: 'y = -x' };
    return undefined;
  };

  const getGridCentre = () => {
    if (transformType === 'rotate') return rotCentre;
    if (transformType === 'enlarge') return enlCentre;
    return undefined;
  };

  const getGridVector = () => {
    if (transformType === 'translate') return [vecX, vecY] as [number, number];
    return undefined;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24">
      {/* 1. Dedicated Laboratory Top Toolbar */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Shape Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider hidden sm:inline mr-1">
            Shape:
          </span>
          {[
            { id: 'triangle', label: 'Triangle' },
            { id: 'lshape', label: 'L-Shape' },
            { id: 'quad', label: 'Quadrilateral' },
          ].map(p => (
            <button
              key={p.id}
              onClick={() => handlePresetChange(p.id as 'triangle' | 'lshape' | 'quad')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                shapePreset === p.id && !isDrawingCustom
                  ? 'bg-[var(--primary)] text-white shadow-xs'
                  : 'bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]'
              }`}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handlePresetChange('custom')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              isDrawingCustom || shapePreset === 'custom'
                ? 'bg-[var(--primary)] text-white shadow-xs'
                : 'bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Draw Shape</span>
          </button>
        </div>

        {/* View Mode Controls (Both / Object Only / Image Only) */}
        <div className="flex items-center p-1 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-xs">
          {[
            { id: 'both', label: 'Object & Image' },
            { id: 'object', label: 'Object Only' },
            { id: 'image', label: 'Image Only' },
          ].map(v => (
            <button
              key={v.id}
              onClick={() => setViewMode(v.id as any)}
              className={`px-3 py-1 rounded-xl font-bold transition-all ${
                viewMode === v.id
                  ? 'bg-[var(--primary)] text-white shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        {/* Quick Toggles: Guides, Grid Snap, Undo, Reset */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowRays(!showRays)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              showRays 
                ? 'bg-[var(--primary)]/15 border-[var(--primary)] text-[var(--primary)] font-bold' 
                : 'bg-[var(--surface-hover)] border-[var(--border)] text-[var(--muted)]'
            }`}
            title="Toggle Construction Lines & Rays"
          >
            {showRays ? 'Guides: On' : 'Guides: Off'}
          </button>

          <button
            onClick={() => setGridSnap(!gridSnap)}
            className={`p-2 rounded-xl text-xs font-semibold border transition-all ${
              gridSnap
                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'bg-[var(--surface-hover)] border-[var(--border)] text-[var(--muted)]'
            }`}
            title={gridSnap ? 'Grid Snap: Integer Points' : 'Grid Snap: Free Float'}
          >
            <Magnet className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleUndo}
            disabled={history.length === 0}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--surface-hover)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            title="Undo Vertex Move"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Undo</span>
          </button>

          <button
            onClick={handleReset}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--surface-hover)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)] transition-colors"
            title="Reset all transformation settings"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* 2. Workspace Layout: 68% Coordinate Plane & 32% Control Panel on Desktop */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Large Central Coordinate Plane (approx 68% width on desktop) */}
        <div className="order-2 space-y-4 lg:order-1 lg:col-span-8">
          <div className="p-4 sm:p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm flex flex-col items-center space-y-3">
            {isDrawingCustom && (
              <div className="w-full p-3 rounded-2xl bg-[var(--primary)]/10 border border-[var(--primary)]/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[var(--text)]">
                  Click grid intersections to place corners ({customVertices.length} placed, need at least 3, max 8).
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={customVertices.length === 0}
                    onClick={() => setCustomVertices(v => v.slice(0, -1))}
                    className="px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Undo Corner
                  </button>
                  <button
                    type="button"
                    disabled={customVertices.length === 0}
                    onClick={() => setCustomVertices([])}
                    className="px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                  <button
                    type="button"
                    disabled={customVertices.length < 3}
                    onClick={handleFinishCustomShape}
                    className="px-3 py-1 rounded-lg bg-[var(--primary)] text-white font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Finish Shape</span>
                  </button>
                </div>
              </div>
            )}
            <InteractiveCoordinateGrid
              objectPolygon={isDrawingCustom ? customVertices : (viewMode === 'image' ? [] : objectPoly)}
              imagePolygon={isDrawingCustom ? undefined : (viewMode === 'object' ? undefined : fullImagePoly)}
              mirrorLine={!isDrawingCustom && showRays ? getGridMirrorLine() : undefined}
              centrePoint={!isDrawingCustom && showRays ? getGridCentre() : undefined}
              vector={!isDrawingCustom && showRays ? getGridVector() : undefined}
              defaultShowVector={true}
              onVectorChange={!isDrawingCustom && transformType === 'translate' ? handleVectorChange : undefined}
              onPlotPoint={isDrawingCustom ? handlePlotCustomVertex : undefined}
              showConstructionRays={showRays}
              interactive={!isDrawingCustom && viewMode !== 'image'}
              gridSnap={gridSnap}
              onObjectChange={handleObjectChange}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragCancel={handleDragCancel}
              width={560}
              height={560}
            />
          </div>

          {/* Coordinate Readout Table */}
          {showCoordinates && (
            <div className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs overflow-x-auto scrollbar-hidden">
              <div className="flex items-center justify-between mb-3 border-b border-[var(--border)] pb-2.5">
                <span className="text-xs font-black uppercase tracking-wider text-[var(--primary)] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Live Coordinates Readout</span>
                </span>
                <span className="text-xs text-[var(--muted)] font-mono font-bold">
                  {transformType.toUpperCase()} MODE
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-xs">
                {objectPoly.map((pt, i) => {
                  const img = fullImagePoly[i];
                  const label = String.fromCharCode(65 + i);
                  return (
                    <div key={i} className="p-2.5 rounded-xl bg-[var(--surface-hover)] border border-[var(--border)]">
                      <span className="font-bold text-blue-600 dark:text-blue-400 block font-mono">
                        {label}({pt.x}, {pt.y})
                      </span>
                      {img && (
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 block font-mono mt-0.5">
                          {label}'({img.x}, {img.y})
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Dedicated Control Panel (approx 32% width on desktop) */}
        <div className="order-1 space-y-6 lg:order-2 lg:col-span-4">
          {/* Section 1: Choose Transformation */}
          <div className="p-5 sm:p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-[var(--muted)] block">
              Transformation
            </span>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'translate', label: 'Translation', icon: Move },
                { id: 'reflect', label: 'Reflection', icon: FlipHorizontal },
                { id: 'rotate', label: 'Rotation', icon: RotateCw },
                { id: 'enlarge', label: 'Enlargement', icon: Maximize },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setTransformType(t.id as any)}
                  className={`p-3 rounded-2xl border text-xs font-bold flex items-center space-x-2 transition-all ${
                    transformType === t.id
                      ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm'
                      : 'bg-[var(--surface-hover)] border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]'
                  }`}
                >
                  <t.icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Transformation controls */}
          <div className="p-5 sm:p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
              <span className="text-xs font-black uppercase tracking-wider text-[var(--primary)]">
                Transformation details
              </span>
              <span className="text-[11px] text-[var(--muted)]">Adjust values</span>
            </div>

            {/* Translation Controls */}
            {transformType === 'translate' && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-[var(--muted)]">Translation vector</span>
                  <div className="flex items-center gap-2" role="group" aria-label="Translation vector">
                    <span aria-hidden="true" className="text-4xl leading-none text-[var(--muted)]">[</span>
                    <div className="flex flex-col gap-1 w-24">
                      <label className="sr-only" htmlFor="translation-vector-x">Top value: horizontal x movement</label>
                      <SignedNumberInput id="translation-vector-x" step="any" value={vecXDraft} onChange={value => { setVecXDraft(value); if (value !== '' && value !== '-' && Number.isFinite(Number(value))) setVecX(Number(value)); }} aria-label="Horizontal x value of translation vector" containerClassName="rounded-lg bg-[var(--surface-hover)]" className="px-2 py-1.5 text-center font-mono font-bold text-[var(--text)]" />
                      <span aria-hidden="true" className="border-t border-[var(--muted)] opacity-60" />
                      <label className="sr-only" htmlFor="translation-vector-y">Bottom value: vertical y movement</label>
                      <SignedNumberInput id="translation-vector-y" step="any" value={vecYDraft} onChange={value => { setVecYDraft(value); if (value !== '' && value !== '-' && Number.isFinite(Number(value))) setVecY(Number(value)); }} aria-label="Vertical y value of translation vector" containerClassName="rounded-lg bg-[var(--surface-hover)]" className="px-2 py-1.5 text-center font-mono font-bold text-[var(--text)]" />
                    </div>
                    <span aria-hidden="true" className="text-4xl leading-none text-[var(--muted)]">]</span>
                  </div>
                </div>
                <p className="text-[11px] text-[var(--muted)]">
                  Tip: Drag the blue arrow tip directly on the graph (with Guides On) to change this column vector live.
                </p>
              </div>
            )}

            {/* Reflection Controls */}
            {transformType === 'reflect' && (
              <div className="space-y-3">
                <span className="text-xs text-[var(--muted)] font-semibold block">Select Mirror Line</span>
                <div className="space-y-1.5">
                  {[
                    { id: 'y-axis', label: 'y-axis (line x = 0)' },
                    { id: 'x-axis', label: 'x-axis (line y = 0)' },
                    { id: 'y=x', label: 'Diagonal line y = x' },
                    { id: 'y=-x', label: 'Diagonal line y = -x' },
                    { id: 'vertical', label: 'Vertical line x = a' },
                    { id: 'horizontal', label: 'Horizontal line y = b' },
                  ].map(m => (
                    <button
                      key={m.id}
                      onClick={() => setReflectionMode(m.id as any)}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs font-bold transition-all ${
                        reflectionMode === m.id
                          ? 'bg-[var(--primary)]/10 border-[var(--primary)] text-[var(--primary)]'
                          : 'bg-[var(--surface-hover)] border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {(reflectionMode === 'horizontal' || reflectionMode === 'vertical') && (
                  <div className="pt-2">
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span>Line Position Value</span>
                      <span className="font-mono text-[var(--primary)]">{refValue}</span>
                    </div>
                    <input
                      type="range"
                      min="-5"
                      max="5"
                      step="1"
                      value={refValue}
                      onChange={e => setRefValue(Number(e.target.value))}
                      className="w-full accent-[var(--primary)] cursor-pointer"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Rotation Controls */}
            {transformType === 'rotate' && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs text-[var(--muted)] font-semibold block mb-2">Angle & Direction</span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { angle: 90, label: '90° ACW' },
                      { angle: 180, label: '180°' },
                      { angle: 270, label: '90° CW' },
                    ].map(a => (
                      <button
                        key={a.angle}
                        onClick={() => setRotAngle(a.angle)}
                        className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all ${
                          rotAngle === a.angle
                            ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-xs'
                            : 'bg-[var(--surface-hover)] border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]'
                        }`}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-xs text-[var(--muted)] font-semibold block mb-2">Centre of Rotation (h, k)</span>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[var(--muted)] block mb-1">Centre X:</span>
                      <SignedNumberInput
                        aria-label="Rotation centre X"
                        value={rotCentre.x}
                        onChange={val => { if (val !== '' && val !== '-' && Number.isFinite(Number(val))) setRotCentre({ ...rotCentre, x: Number(val) }); }}
                        containerClassName="bg-[var(--surface-hover)]"
                        className="p-2 text-center font-bold text-[var(--text)]"
                      />
                    </div>
                    <div>
                      <span className="text-[var(--muted)] block mb-1">Centre Y:</span>
                      <SignedNumberInput
                        aria-label="Rotation centre Y"
                        value={rotCentre.y}
                        onChange={val => { if (val !== '' && val !== '-' && Number.isFinite(Number(val))) setRotCentre({ ...rotCentre, y: Number(val) }); }}
                        containerClassName="bg-[var(--surface-hover)]"
                        className="p-2 text-center font-bold text-[var(--text)]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Enlargement Controls */}
            {transformType === 'enlarge' && (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Scale Factor (k)</span>
                    <span className="font-mono text-[var(--primary)]">{scaleFactor}</span>
                  </div>
                  <input
                    type="range"
                    min="-3"
                    max="3"
                    step="0.5"
                    value={scaleFactor}
                    onChange={e => setScaleFactor(Number(e.target.value))}
                    className="w-full accent-[var(--primary)] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[var(--muted)] font-mono mt-1">
                    <span>-3 (Inverted)</span>
                    <span>0.5 (Reduction)</span>
                    <span>3 (Enlarged)</span>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-[var(--muted)] font-semibold block mb-2">Centre of Enlargement (h, k)</span>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[var(--muted)] block mb-1">Centre X:</span>
                      <SignedNumberInput
                        aria-label="Enlargement centre X"
                        value={enlCentre.x}
                        onChange={val => { if (val !== '' && val !== '-' && Number.isFinite(Number(val))) setEnlCentre({ ...enlCentre, x: Number(val) }); }}
                        containerClassName="bg-[var(--surface-hover)]"
                        className="p-2 text-center font-bold text-[var(--text)]"
                      />
                    </div>
                    <div>
                      <span className="text-[var(--muted)] block mb-1">Centre Y:</span>
                      <SignedNumberInput
                        aria-label="Enlargement centre Y"
                        value={enlCentre.y}
                        onChange={val => { if (val !== '' && val !== '-' && Number.isFinite(Number(val))) setEnlCentre({ ...enlCentre, y: Number(val) }); }}
                        containerClassName="bg-[var(--surface-hover)]"
                        className="p-2 text-center font-bold text-[var(--text)]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
