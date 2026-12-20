/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect } from 'vitest';
import {
  translatePoint,
  reflectPoint,
  rotatePoint,
  enlargePoint,
  applyPipeline,
  polygonSideLengths,
  doesPreserveOrientation
} from './mathEngine';

describe('CSEC Transformations Mathematical Engine', () => {
  it('correctly calculates translation vectors', () => {
    const p = { x: 2, y: 3 };
    const translated = translatePoint(p, [4, -1]);
    expect(translated).toEqual({ x: 6, y: 2 });
  });

  it('correctly calculates standard reflections', () => {
    const p = { x: 3, y: 5 };
    expect(reflectPoint(p, 'x-axis')).toEqual({ x: 3, y: -5 });
    expect(reflectPoint(p, 'y-axis')).toEqual({ x: -3, y: 5 });
    expect(reflectPoint(p, 'y=x')).toEqual({ x: 5, y: 3 });
    expect(reflectPoint(p, 'y=-x')).toEqual({ x: -5, y: -3 });
  });

  it('correctly calculates reflections in parallel lines', () => {
    const p = { x: 2, y: 1 };
    // Reflection in y = 3 (horizontal, y' = 2*3 - 1 = 5)
    expect(reflectPoint(p, { type: 'horizontal', y: 3 })).toEqual({ x: 2, y: 5 });
    // Reflection in x = 4 (vertical, x' = 2*4 - 2 = 6)
    expect(reflectPoint(p, { type: 'vertical', x: 4 })).toEqual({ x: 6, y: 1 });
  });

  it('correctly calculates rotations about origin and custom centre', () => {
    const p = { x: 3, y: 0 };
    // 90 deg anticlockwise about origin
    expect(rotatePoint(p, 90, { x: 0, y: 0 })).toEqual({ x: 0, y: 3 });
    // 180 deg about origin
    expect(rotatePoint(p, 180, { x: 0, y: 0 })).toEqual({ x: -3, y: 0 });

    // Rotation about centre (1, 1) by 90 deg
    const p2 = { x: 3, y: 1 };
    expect(rotatePoint(p2, 90, { x: 1, y: 1 })).toEqual({ x: 1, y: 3 });
  });

  it('correctly calculates enlargement with positive, fractional, and negative scale factors', () => {
    const p = { x: 2, y: 3 };
    // Scale factor 2 about origin
    expect(enlargePoint(p, 2, { x: 0, y: 0 })).toEqual({ x: 4, y: 6 });
    // Fractional scale factor 0.5 about (1, 1)
    const centre = { x: 1, y: 1 };
    // x' = 1 + 0.5*(2 - 1) = 1.5; y' = 1 + 0.5*(3 - 1) = 2.0
    expect(enlargePoint(p, 0.5, centre)).toEqual({ x: 1.5, y: 2 });
    // Negative scale factor -1 about origin
    expect(enlargePoint(p, -1, { x: 0, y: 0 })).toEqual({ x: -2, y: -3 });
  });

  it('correctly executes combined transformation pipelines', () => {
    const triangle = [
      { x: 1, y: 1 },
      { x: 3, y: 1 },
      { x: 1, y: 4 }
    ];
    // First translate by [2, 3], then reflect in x-axis
    const result = applyPipeline(triangle, [
      { type: 'translate', vector: [2, 3] },
      { type: 'reflect', axis: 'x-axis' }
    ]);
    expect(result).toEqual([
      { x: 3, y: -4 },
      { x: 5, y: -4 },
      { x: 3, y: -7 }
    ]);
  });

  it('preserves side lengths under rigid transformations', () => {
    const triangle = [
      { x: 0, y: 0 },
      { x: 3, y: 0 },
      { x: 0, y: 4 }
    ];
    const originalLengths = polygonSideLengths(triangle);
    const rotated = rotatePoint({ x: 0, y: 0 }, 90);
    // Rotating polygon
    const rotatedPoly = triangle.map(pt => rotatePoint(pt, 90));
    const rotatedLengths = polygonSideLengths(rotatedPoly);
    expect(rotatedLengths).toEqual(originalLengths);
  });

  it('correctly determines orientation preservation for transformations', () => {
    expect(doesPreserveOrientation('translate')).toBe(true);
    expect(doesPreserveOrientation('rotate')).toBe(true);
    expect(doesPreserveOrientation('reflect')).toBe(false);
    expect(doesPreserveOrientation('enlarge', 2)).toBe(true);
    expect(doesPreserveOrientation('enlarge', -2)).toBe(true);
  });
});
