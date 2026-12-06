import { describe, expect, it, vi } from 'vitest';
import { createTransformGesture } from './engine/transform-gesture';
import { runImmediateTransform } from './engine/transform-immediate';
import { updateLayerTransform } from './engine/transform-update';
import { finishLayerTransform } from './engine/transform-lifecycle';
import { createRasterTransformCache } from './engine/raster-transform-source';
import type { TransformGesture, TransformPoint } from './engine/transform-command-types';

function fixture(pendingSelection = false) {
  const original = { width: 100, height: 100 } as HTMLCanvasElement;
  const output = {} as HTMLCanvasElement;
  const extracted = { width: 100, height: 100 } as HTMLCanvasElement;
  let activeId = 2;
  const before = { layers: [{ id: 2, canvas: original, text: null }] };
  const bounds = { x: 0, y: 0, w: 100, h: 100 };
  const gesture = createTransformGesture({ id: 2, canvas: original }, bounds, {
    keyboard: true,
    pendingSelection,
    start: { x: 0, y: 0 },
    handle: -1,
    rotate: false,
  });
  const context = {
    canvas: { width: 100, height: 100 },
    save: vi.fn(),
    resetTransform: vi.fn(),
    clearRect: vi.fn(),
    transform: vi.fn(),
    drawImage: vi.fn(),
    restore: vi.fn(),
  };
  const update = {
    activeId: () => activeId,
    activeCanvas: () => output,
    context: () => context as unknown as CanvasRenderingContext2D,
    zoom: 1,
    width: 100,
    height: 100,
    snap: (bounds: { x: number; y: number; w: number; h: number }) => bounds,
    guides: vi.fn(),
    prepareEdit: vi.fn(() => before),
    extract: vi.fn(() => {
      activeId = 3;
      return { before, item: { canvas: extracted }, bounds };
    }),
    rasterTransforms: createRasterTransformCache(),
    replaceText: vi.fn(),
    renderDocument: vi.fn(),
    refreshFrame: vi.fn(),
    say: vi.fn(),
  };
  const history = {
    restore: vi.fn(),
    clearMask: vi.fn(),
    selectLayer: vi.fn(),
    shouldReturnToSmart: () => true,
    chooseSmart: vi.fn(),
    remember: vi.fn(),
    renderLayers: vi.fn(),
    say: vi.fn(),
    refreshBounds: vi.fn(),
    renderOverlay: vi.fn(),
    resizeViewport: vi.fn(),
  };
  const events: string[] = [];
  const ports = {
    set: vi.fn((value: TransformGesture | null) => {
      events.push(value ? 'active' : 'idle');
    }),
    move: vi.fn((g: TransformGesture, p: TransformPoint, preserve: boolean, bypass: boolean) => {
      events.push('move');
      updateLayerTransform(g, p, preserve, bypass, update);
      updateLayerTransform(g, p, preserve, bypass, update);
    }),
    finish: vi.fn((g: TransformGesture, cancelled: boolean) => {
      events.push('finish');
      finishLayerTransform(g, cancelled, history);
    }),
    syncTool: vi.fn(() => {
      events.push('sync');
    }),
    say: vi.fn(),
  };
  return { gesture, before, original, extracted, context, update, history, events, ports };
}

describe('Paint immediate transform transaction', () => {
  it.each([false, true])('uses one COW preparation and history entry, pending selection = %s', (pending) => {
    const f = fixture(pending);
    expect(f.gesture.documentBefore).toBeUndefined();
    runImmediateTransform(f.gesture, { x: 1, y: 0 }, f.ports);
    expect(f.ports.move).toHaveBeenCalledWith(f.gesture, { x: 1, y: 0 }, false, true);
    expect(f.update.prepareEdit).toHaveBeenCalledTimes(1);
    expect(f.update.extract).toHaveBeenCalledTimes(pending ? 1 : 0);
    expect(f.history.remember).toHaveBeenCalledTimes(1);
    expect(f.history.remember).toHaveBeenCalledWith(f.before);
    expect(f.gesture.sourceCanvas).toBe(pending ? f.extracted : f.original);
    expect(f.history.restore).not.toHaveBeenCalled();
    expect(f.events).toEqual(['active', 'move', 'idle', 'finish', 'sync']);
  });

  it('leaves unchanged transformations without a snapshot or history entry', () => {
    const f = fixture();
    runImmediateTransform(f.gesture, { x: 0, y: 0 }, f.ports);
    expect(f.update.prepareEdit).not.toHaveBeenCalled();
    expect(f.history.remember).not.toHaveBeenCalled();
    expect(f.history.restore).not.toHaveBeenCalled();
    expect(f.ports.set).toHaveBeenLastCalledWith(null);
    expect(f.ports.syncTool).toHaveBeenCalledTimes(1);
  });

  it('rolls back drawing failures after clearing the active gesture, without recording history', () => {
    const f = fixture();
    f.context.drawImage.mockImplementation(() => {
      throw new Error('Raster unavailable');
    });
    runImmediateTransform(f.gesture, { x: 1, y: 0 }, f.ports);
    expect(f.ports.say).toHaveBeenCalledWith('Could not transform layer: Raster unavailable');
    expect(f.ports.finish).toHaveBeenCalledWith(f.gesture, true);
    expect(f.history.restore).toHaveBeenCalledWith(f.before);
    expect(f.history.remember).not.toHaveBeenCalled();
    expect(f.events).toEqual(['active', 'move', 'idle', 'finish', 'sync']);
  });

  it('restores the temporary tool even if finalization fails', () => {
    const f = fixture();
    f.ports.finish.mockImplementationOnce(() => {
      throw new Error('Finalize failed');
    });
    expect(() => runImmediateTransform(f.gesture, { x: 1, y: 0 }, f.ports)).toThrow('Finalize failed');
    expect(f.ports.set).toHaveBeenLastCalledWith(null);
    expect(f.ports.syncTool).toHaveBeenCalledTimes(1);
  });
});
