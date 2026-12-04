import { describe, expect, it, vi } from 'vitest';
import { renderSharedPresence } from './engine/shared-presence-render';
import { validatePaintPresence } from './collaboration/presence-validation';
import { presence, size } from './collaboration/presence-fixture';

describe('engine presence overlay', () => {
  it('projects remote cursor and selection coordinates through pan/zoom without touching artwork', () => {
    const methods = [
      'clearRect',
      'save',
      'restore',
      'beginPath',
      'rect',
      'clip',
      'setLineDash',
      'strokeRect',
      'moveTo',
      'lineTo',
      'closePath',
      'fill',
      'stroke',
      'fillRect',
      'fillText',
    ];
    const context = Object.fromEntries(methods.map((method) => [method, vi.fn()]));
    context.measureText = vi.fn(() => ({ width: 60 }));
    const peer = {
      ...validatePaintPresence(
        presence({ cursor: { x: 50, y: 25 }, selection: { x: 10, y: 10, w: 30, h: 20 } }),
        size,
      )!,
      clientId: 2,
    };
    renderSharedPresence(
      context as unknown as CanvasRenderingContext2D,
      800,
      500,
      { x: 100, y: 20, zoom: 2, ...size },
      [peer],
    );
    expect(context.clearRect).toHaveBeenCalledWith(0, 0, 800, 500);
    expect(context.strokeRect).toHaveBeenCalledWith(120, 40, 60, 40);
    expect(context.moveTo).toHaveBeenCalledWith(200, 70);
    expect(context.fillText).toHaveBeenCalledWith('Artist', expect.any(Number), expect.any(Number), expect.any(Number));
    expect(context.save).toHaveBeenCalledTimes(2);
    expect(context.restore).toHaveBeenCalledTimes(2);
  });
});
