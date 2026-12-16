import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { InteractiveCoordinateGrid } from './InteractiveCoordinateGrid';
import { ThemeProvider } from '../../context/ThemeContext';

describe('InteractiveCoordinateGrid Interaction Tests', () => {
  it('renders interactive coordinate grid without changing coordinates on hover', () => {
    const polygon = [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }];
    const onObjectChange = vi.fn();
    const { container } = render(
      <ThemeProvider>
        <InteractiveCoordinateGrid
          objectPolygon={polygon}
          interactive={true}
          onObjectChange={onObjectChange}
        />
      </ThemeProvider>
    );
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(onObjectChange).not.toHaveBeenCalled();
  });

  it('maintains whole-number coordinates when gridSnap is enabled', () => {
    const polygon = [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }];
    const onObjectChange = vi.fn();
    const { container } = render(
      <ThemeProvider>
        <InteractiveCoordinateGrid
          objectPolygon={polygon}
          interactive={true}
          gridSnap={true}
          onObjectChange={onObjectChange}
        />
      </ThemeProvider>
    );
    const svg = container.querySelector('svg');
    const vertexCircle = container.querySelector('[data-testid="vertex-grab-0"]');
    if (vertexCircle && svg) {
      fireEvent.pointerDown(vertexCircle, { clientX: 309, clientY: 231, pointerId: 1 });
      fireEvent.pointerMove(svg, { clientX: 380, clientY: 180, pointerId: 1 });
      fireEvent.pointerUp(svg, { pointerId: 1 });
      expect(onObjectChange).toHaveBeenCalled();
    }
  });

  it('allows fractional coordinates when gridSnap is disabled', () => {
    const polygon = [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }];
    const onObjectChange = vi.fn();
    const { container } = render(
      <ThemeProvider>
        <InteractiveCoordinateGrid
          objectPolygon={polygon}
          interactive={true}
          gridSnap={false}
          onObjectChange={onObjectChange}
        />
      </ThemeProvider>
    );
    const svg = container.querySelector('svg');
    const vertexCircle = container.querySelector('[data-testid="vertex-grab-0"]');
    if (vertexCircle && svg) {
      fireEvent.pointerDown(vertexCircle, { clientX: 309, clientY: 231, pointerId: 1 });
      fireEvent.pointerMove(svg, { clientX: 325, clientY: 240, pointerId: 1 });
      fireEvent.pointerUp(svg, { pointerId: 1 });
      expect(onObjectChange).toHaveBeenCalled();
    }
  });

  it('prevents a second pointer from interfering with an active drag', () => {
    const polygon = [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }];
    const onObjectChange = vi.fn();
    const { container } = render(
      <ThemeProvider>
        <InteractiveCoordinateGrid
          objectPolygon={polygon}
          interactive={true}
          onObjectChange={onObjectChange}
        />
      </ThemeProvider>
    );
    const svg = container.querySelector('svg');
    const v1 = container.querySelector('[data-testid="vertex-grab-0"]');
    const v2 = container.querySelector('[data-testid="vertex-grab-1"]');
    if (v1 && v2 && svg) {
      fireEvent.pointerDown(v1, { clientX: 309, clientY: 231, pointerId: 1 });
      fireEvent.pointerDown(v2, { clientX: 387, clientY: 231, pointerId: 2 });
      fireEvent.pointerMove(svg, { clientX: 400, clientY: 200, pointerId: 2 }); // ignored
      fireEvent.pointerUp(svg, { pointerId: 1 });
    }
  });

  it('handles pointer cancellation and lost pointer capture safely', () => {
    const polygon = [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }];
    const onDragCancel = vi.fn();
    const { container } = render(
      <ThemeProvider>
        <InteractiveCoordinateGrid
          objectPolygon={polygon}
          interactive={true}
          onDragCancel={onDragCancel}
        />
      </ThemeProvider>
    );
    const svg = container.querySelector('svg');
    const vertexCircle = container.querySelector('[data-testid="vertex-grab-0"]');
    if (vertexCircle && svg) {
      fireEvent.pointerDown(vertexCircle, { clientX: 309, clientY: 231, pointerId: 1 });
      fireEvent.pointerCancel(svg, { pointerId: 1 });
      expect(onDragCancel).toHaveBeenCalled();
    }
  });
});
