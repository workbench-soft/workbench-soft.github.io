import { describe, expect, it, vi } from 'vitest';
import { createPresenceInput } from './engine/shared-presence-input';
import { validatePaintPresence } from './collaboration/presence-validation';
import { identity, size } from './collaboration/presence-fixture';

describe('engine presence sampling and overlay', () => {
  it('does no pointer sampling work until attached and bounds long stroke and selection previews', () => {
    const input = createPresenceInput(() => size);
    const options = { tool: 'brush', drawing: true, width: 20 };
    input.sample({ x: 5, y: 5 }, options);
    expect(input.getLocal().cursor).toBeNull();
    const receive = vi.fn();
    const stop = input.subscribe(receive);
    for (let x = 0; x < 200; x++) input.sample({ x, y: 10 }, options);
    expect(input.getLocal().stroke?.points).toHaveLength(128);
    expect(input.getLocal().stroke?.points[0].x).toBe(72);
    input.sample({ x: -20, y: 700 }, { ...options, selection: { x: -10, y: 20, w: 50, h: 30 } });
    expect(input.getLocal().cursor).toBeNull();
    expect(input.getLocal().stroke?.points.at(-1)).toEqual({ x: 0, y: 600 });
    expect(input.getLocal().selection).toEqual({ x: 0, y: 20, w: 40, h: 30 });
    input.end();
    expect(receive.mock.lastCall?.[1]).toBe(true);
    expect(validatePaintPresence({ version: 1, user: identity, ...input.getLocal() }, size)).not.toBeNull();
    input.clearLocal();
    expect(input.getLocal()).toEqual({ tool: null, cursor: null, selection: null, stroke: null });
    stop();
    input.dispose();
  });

  it('keeps shape endpoints stable and gives successive strokes independent preview IDs', () => {
    const input = createPresenceInput(() => size);
    input.subscribe(() => {});
    input.sample({ x: 10, y: 20 }, { tool: 'rect', drawing: true });
    input.sample({ x: 30, y: 40 }, { tool: 'rect', drawing: true });
    input.sample({ x: 50, y: 60 }, { tool: 'rect', drawing: true });
    expect(input.getLocal().stroke?.points).toEqual([
      { x: 10, y: 20 },
      { x: 50, y: 60 },
    ]);
    const first = input.getLocal().stroke?.id;
    input.end();
    input.sample({ x: 50, y: 60 }, { tool: 'rect', drawing: true });
    expect(input.getLocal().stroke?.id).not.toBe(first);
  });

  it('publishes committed selections without pointer samples and clears them immediately without changing strokes', () => {
    const input = createPresenceInput(() => size);
    input.setSelection({ x: 10, y: 20, w: 30, h: 40 });
    expect(input.getLocal().selection).toBeNull();
    const receive = vi.fn();
    input.subscribe(receive);
    input.sample({ x: 10, y: 20 }, { tool: 'brush', drawing: true });
    const { cursor, stroke } = input.getLocal();
    input.setSelection({ x: -10, y: 20, w: 40, h: 30 });
    expect(input.getLocal()).toEqual({ tool: 'brush', cursor, stroke, selection: { x: 0, y: 20, w: 30, h: 30 } });
    expect(receive.mock.lastCall?.[1]).toBe(false);
    receive.mockClear();
    input.setSelection({ x: 0, y: 20, w: 30, h: 30 });
    expect(receive).not.toHaveBeenCalled();
    input.setSelection(null);
    expect(receive.mock.lastCall).toEqual([{ tool: 'brush', cursor, stroke, selection: null }, true]);
    input.setSelection({ x: 0, y: 0, w: 960, h: 600 });
    input.end();
    expect(input.getLocal().selection).toEqual({ x: 0, y: 0, w: 960, h: 600 });
    expect(input.getLocal().stroke).toBeNull();
  });
});
