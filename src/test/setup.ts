import '@testing-library/jest-dom/vitest';

if (typeof window !== 'undefined') {
  if (!window.requestAnimationFrame) {
    window.requestAnimationFrame = (cb: FrameRequestCallback) => window.setTimeout(cb, 0) as unknown as number;
    window.cancelAnimationFrame = (id: number) => window.clearTimeout(id);
  }

  const originalGetBoundingClientRect = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function() {
    if (this.tagName === 'svg' || (this as HTMLElement).tagName === 'SVG') {
      return {
        width: 540,
        height: 540,
        top: 0,
        left: 0,
        bottom: 540,
        right: 540,
        x: 0,
        y: 0,
        toJSON: () => {},
      };
    }
    return originalGetBoundingClientRect.call(this);
  };
}
