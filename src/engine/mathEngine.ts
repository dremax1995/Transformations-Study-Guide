/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Point {
  x: number;
  y: number;
}

export type Polygon = Point[];

export interface TransformationResult {
  object: Polygon;
  image: Polygon;
  details: string;
  invariantPoints: Point[];
  preservesOrientation: boolean;
  congruent: boolean;
  similar: boolean;
}

// Helper: round to 4 decimal places to avoid floating point noise
export function round(val: number, decimals = 4): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

export function roundPoint(p: Point): Point {
  return { x: round(p.x), y: round(p.y) };
}

export function roundPolygon(poly: Polygon): Polygon {
  return poly.map(roundPoint);
}

/**
 * 1. TRANSLATION
 * Mapping: (x, y) -> (x + a, y + b)
 */
export function translatePoint(p: Point, vector: [number, number]): Point {
  return {
    x: p.x + vector[0],
    y: p.y + vector[1],
  };
}

export function translatePolygon(poly: Polygon, vector: [number, number]): Polygon {
  return poly.map(p => translatePoint(p, vector));
}

/**
 * 2. REFLECTION
 * Supports x-axis, y-axis, y=x, y=-x, horizontal y=b, vertical x=a, and general line Ax + By + C = 0.
 */
export type ReflectionAxis = 
  | 'x-axis' 
  | 'y-axis' 
  | 'y=x' 
  | 'y=-x' 
  | { type: 'horizontal'; y: number } 
  | { type: 'vertical'; x: number }
  | { type: 'general'; a: number; b: number; c: number };

export function reflectPoint(p: Point, axis: ReflectionAxis): Point {
  if (axis === 'x-axis') {
    return { x: p.x, y: -p.y };
  }
  if (axis === 'y-axis') {
    return { x: -p.x, y: p.y };
  }
  if (axis === 'y=x') {
    return { x: p.y, y: p.x };
  }
  if (axis === 'y=-x') {
    return { x: -p.y, y: -p.x };
  }
  if (typeof axis === 'object') {
    if (axis.type === 'horizontal') {
      // y = b => reflection y' = 2b - y
      const b = axis.y;
      return { x: p.x, y: 2 * b - p.y };
    }
    if (axis.type === 'vertical') {
      // x = a => reflection x' = 2a - x
      const a = axis.x;
      return { x: 2 * a - p.x, y: p.y };
    }
    if (axis.type === 'general') {
      // Line Ax + By + C = 0
      const { a, b, c } = axis;
      const denom = a * a + b * b;
      if (denom === 0) return p;
      const x = p.x;
      const y = p.y;
      const factor = (2 * (a * x + b * y + c)) / denom;
      return {
        x: x - a * factor,
        y: y - b * factor,
      };
    }
  }
  return p;
}

export function reflectPolygon(poly: Polygon, axis: ReflectionAxis): Polygon {
  return poly.map(p => reflectPoint(p, axis));
}

/**
 * 3. ROTATION
 * About centre (h, k) through angle in degrees (positive = anticlockwise)
 */
export function rotatePoint(p: Point, angleDegrees: number, centre: Point = { x: 0, y: 0 }): Point {
  const rad = (angleDegrees * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const h = centre.x;
  const k = centre.y;

  const xRel = p.x - h;
  const yRel = p.y - k;

  const xNew = h + xRel * cos - yRel * sin;
  const yNew = k + xRel * sin + yRel * cos;

  return { x: round(xNew), y: round(yNew) };
}

export function rotatePolygon(poly: Polygon, angleDegrees: number, centre: Point = { x: 0, y: 0 }): Polygon {
  return poly.map(p => rotatePoint(p, angleDegrees, centre));
}

/**
 * 4. ENLARGEMENT
 * About centre (h, k) with scale factor s
 */
export function enlargePoint(p: Point, scaleFactor: number, centre: Point = { x: 0, y: 0 }): Point {
  const h = centre.x;
  const k = centre.y;
  const xNew = h + scaleFactor * (p.x - h);
  const yNew = k + scaleFactor * (p.y - k);
  return { x: round(xNew), y: round(yNew) };
}

export function enlargePolygon(poly: Polygon, scaleFactor: number, centre: Point = { x: 0, y: 0 }): Polygon {
  return poly.map(p => enlargePoint(p, scaleFactor, centre));
}

/**
 * GENERAL TRANSFORMATION STEP
 */
export type TransformationStep =
  | { type: 'translate'; vector: [number, number] }
  | { type: 'reflect'; axis: ReflectionAxis }
  | { type: 'rotate'; angle: number; centre: Point }
  | { type: 'enlarge'; scaleFactor: number; centre: Point };

export function applyTransformation(poly: Polygon, step: TransformationStep): Polygon {
  switch (step.type) {
    case 'translate':
      return translatePolygon(poly, step.vector);
    case 'reflect':
      return reflectPolygon(poly, step.axis);
    case 'rotate':
      return rotatePolygon(poly, step.angle, step.centre);
    case 'enlarge':
      return enlargePolygon(poly, step.scaleFactor, step.centre);
  }
}

export function applyPipeline(poly: Polygon, steps: TransformationStep[]): Polygon {
  let current = [...poly];
  for (const step of steps) {
    current = applyTransformation(current, step);
  }
  return current;
}

/**
 * MATHEMATICAL PROPERTIES & UTILITIES
 */

// Signed area of polygon to determine orientation (positive = anticlockwise, negative = clockwise)
export function polygonSignedArea(poly: Polygon): number {
  let area = 0;
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += poly[i].x * poly[j].y;
    area -= poly[j].x * poly[i].y;
  }
  return area / 2;
}

export function doesPreserveOrientation(stepType: 'translate' | 'reflect' | 'rotate' | 'enlarge', scaleFactor?: number): boolean {
  if (stepType === 'reflect') return false;
  if (stepType === 'enlarge' && scaleFactor !== undefined && scaleFactor < 0) return false;
  return true;
}

export function calculateDistance(p1: Point, p2: Point): number {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}

export function polygonSideLengths(poly: Polygon): number[] {
  const lengths: number[] = [];
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    lengths.push(round(calculateDistance(poly[i], poly[next])));
  }
  return lengths;
}
