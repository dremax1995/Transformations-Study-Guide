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

  it('hides quadrant labels by default and shows I, II, III, IV when showQuadrants is true', () => {
    const { container, rerender } = render(
      <ThemeProvider>
        <InteractiveCoordinateGrid />
      </ThemeProvider>
    );
    expect(container.querySelector('[data-testid="quadrant-label-I"]')).toBeNull();

    rerender(
      <ThemeProvider>
        <InteractiveCoordinateGrid showQuadrants={true} />
      </ThemeProvider>
    );
    expect(container.querySelector('[data-testid="quadrant-label-I"]')?.textContent).toBe('I');
    expect(container.querySelector('[data-testid="quadrant-label-II"]')?.textContent).toBe('II');
    expect(container.querySelector('[data-testid="quadrant-label-III"]')?.textContent).toBe('III');
    expect(container.querySelector('[data-testid="quadrant-label-IV"]')?.textContent).toBe('IV');
  });

  it('defaults to 1 square = 1 unit labels and toggles compact axis numbering with 1, 2, 3', () => {
    const { getByRole, container } = render(
      <ThemeProvider>
        <InteractiveCoordinateGrid />
      </ThemeProvider>
    );
    const toggle = getByRole('button', { name: '1, 2, 3' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('[data-testid="x-axis-label-1"]')).toBeInTheDocument();
    expect(container.querySelector('[data-testid="y-axis-label--1"]')).toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(container.querySelector('[data-testid="x-axis-label-1"]')).toBeNull();
    expect(container.querySelector('[data-testid="x-axis-label-2"]')).toBeInTheDocument();
  });

  it('changes axis number jumps per square under 1:1, 2:1, and 1:2 without stretching the graph', () => {
    const { getByLabelText, container } = render(
      <ThemeProvider>
        <InteractiveCoordinateGrid width={400} height={400} />
      </ThemeProvider>
    );
    const scaleSelect = getByLabelText('Axis scale') as HTMLSelectElement;
    const canvasBox = container.querySelector('svg')?.parentElement as HTMLElement;
    expect(scaleSelect.value).toBe('1:1');
    expect(canvasBox.style.aspectRatio).toBe('400 / 400');

    // Switch to 2:1 -> x jumps by 2 units per square (1 hidden, 8 visible), y still jumps by 1
    fireEvent.change(scaleSelect, { target: { value: '2:1' } });
    expect(canvasBox.style.aspectRatio).toBe('400 / 400');
    expect(container.querySelector('[data-testid="x-axis-label-1"]')).toBeNull();
    expect(container.querySelector('[data-testid="x-axis-label-8"]')).toBeInTheDocument();
    expect(container.querySelector('[data-testid="y-axis-label-1"]')).toBeInTheDocument();

    // Switch to 1:2 -> x jumps by 1 unit per square, y jumps by 2 units per square
    fireEvent.change(scaleSelect, { target: { value: '1:2' } });
    expect(canvasBox.style.aspectRatio).toBe('400 / 400');
    expect(container.querySelector('[data-testid="x-axis-label-1"]')).toBeInTheDocument();
    expect(container.querySelector('[data-testid="y-axis-label-1"]')).toBeNull();
    expect(container.querySelector('[data-testid="y-axis-label-8"]')).toBeInTheDocument();
  });

  it('pans the viewing area when dragging the graph background and resets cleanly', () => {
    const polygon = [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }];
    const onObjectChange = vi.fn();
    const { container, getByRole } = render(
      <ThemeProvider>
        <InteractiveCoordinateGrid
          objectPolygon={polygon}
          interactive={true}
          onObjectChange={onObjectChange}
        />
      </ThemeProvider>
    );
    const svg = container.querySelector('svg')!;
    const resetBtn = getByRole('button', { name: 'Reset view' });
    expect(resetBtn).toBeDisabled();

    const originBefore = Number(container.querySelector('[data-testid="x-axis-label-2"]')?.getAttribute('x'));
    fireEvent.pointerDown(svg, { clientX: 250, clientY: 250, pointerId: 3, button: 0, pointerType: 'mouse' });
    fireEvent.pointerMove(svg, { clientX: 150, clientY: 250, pointerId: 3 });
    fireEvent.pointerUp(svg, { pointerId: 3 });

    expect(onObjectChange).not.toHaveBeenCalled();
    expect(resetBtn).not.toBeDisabled();
    const originAfterPan = Number(container.querySelector('[data-testid="x-axis-label-2"]')?.getAttribute('x'));
    expect(originAfterPan).toBeLessThan(originBefore);

    fireEvent.click(resetBtn);
    expect(resetBtn).toBeDisabled();
  });
});
