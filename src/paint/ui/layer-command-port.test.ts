import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import { createLayerPresentation, publishLayerPort } from '../engine/layer-command-port.js';

describe('Paint layer presentation', () => {
  it('releases native layer rows exactly once while keeping snapshots live', () => {
    const target = new EventTarget();
    const release = vi.fn();
    const actions = { busy: () => false, select: vi.fn(), rename: vi.fn(), toggle: vi.fn(), move: vi.fn() };
    const published = publishLayerPort(target, actions, release);
    const receive = vi.fn();
    awaitPaintPort(target, 'layer-port', receive);
    const port = receive.mock.calls[0][0];
    expect(published.isReactOwned()).toBe(false);
    port.claimReact();
    port.claimReact();
    expect(release).toHaveBeenCalledOnce();
    expect(published.isReactOwned()).toBe(true);
    published.update([{ id: 1, name: 'Ink', visible: true, locked: false, canvas: {} as HTMLCanvasElement }], 1, false);
    expect(port.getState().rows[0].name).toBe('Ink');
  });

  it('keeps unchanged rows stable and refreshes only the affected thumbnail', () => {
    const presentation = createLayerPresentation();
    const layers = [
      { id: 1, name: 'Background', visible: true, locked: false, canvas: {} as HTMLCanvasElement },
      { id: 2, name: 'Ink', visible: true, locked: false, canvas: {} as HTMLCanvasElement },
      { id: 3, name: 'Details', visible: true, locked: false, canvas: {} as HTMLCanvasElement },
    ];
    expect(presentation.update(layers, 2)).toBe(true);
    const initial = presentation.getState();
    expect(presentation.update(layers, 2)).toBe(false);
    expect(presentation.getState()).toBe(initial);
    presentation.update(layers, 1);
    const selected = presentation.getState();
    expect(selected.rows[0]).toBe(initial.rows[0]);
    expect(selected.rows[1].version).toBe(initial.rows[1].version);
    presentation.update(layers, 1, true);
    const drawn = presentation.getState();
    expect(drawn.rows[0]).toBe(selected.rows[0]);
    expect(drawn.rows[1]).toBe(selected.rows[1]);
    expect(drawn.rows[2].version).toBe(selected.rows[2].version + 1);
    presentation.update([layers[1], layers[2], layers[0]], 1);
    expect(presentation.getState().rows[0]).toBe(drawn.rows[2]);
    presentation.update([layers[0]], 1);
    expect(presentation.getState().rows).toEqual([drawn.rows[2]]);
  });
});
