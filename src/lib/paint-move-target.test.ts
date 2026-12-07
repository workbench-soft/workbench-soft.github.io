import { describe, expect, it } from 'vitest';
import { moveLayerBounds, pickMoveLayer } from '../paint/engine/layer-transform';

function layer(id: number, alpha: number) {
  return {
    id,
    visible: true,
    locked: false,
    opacity: 1,
    canvas: {
      width: 100,
      height: 100,
      getContext: () => ({ getImageData: () => ({ data: [0, 0, 0, alpha] }) }),
    } as unknown as HTMLCanvasElement,
  };
}

describe('Move tool target selection', () => {
  it('moves full-canvas layers instead of clamping their translation to zero', () => {
    const bounds = { x: 0, y: 0, w: 100, h: 100 };
    expect(moveLayerBounds(bounds, 20, 30, 100, 100)).toEqual({ ...bounds, x: 20, y: 30 });
    expect(moveLayerBounds(bounds, -20, -30, 100, 100)).toEqual({ ...bounds, x: -20, y: -30 });
    expect(moveLayerBounds(bounds, -1000, 1000, 100, 100)).toEqual({ ...bounds, x: -200, y: 200 });
  });

  it('keeps the active layer when starting a drag inside its transparent frame', () => {
    const layers = [layer(1, 255), layer(2, 0)];
    const bounds = { x: 10, y: 10, w: 30, h: 30 };
    expect(pickMoveLayer(layers, 2, bounds, 20, 20)?.id).toBe(2);
    expect(pickMoveLayer(layers, 2, bounds, 50, 50)?.id).toBe(1);
    expect(pickMoveLayer(layers, 2, bounds, 50, 50, false)?.id).toBe(2);
    expect(pickMoveLayer(layers, 2, bounds, 20, 20, true, true)?.id).toBe(1);
  });
});
