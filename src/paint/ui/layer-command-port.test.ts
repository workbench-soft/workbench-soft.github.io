import { describe, expect, it } from 'vitest';
import { createLayerPresentation } from '../../../public/paint/modules/layer-command-port.js';

describe('Paint layer presentation', () => {
  it('keeps unchanged rows stable and refreshes only the affected thumbnail', () => {
    const presentation = createLayerPresentation();
    const layers = [
      { id: 1, name: 'Background', visible: true, locked: false, canvas: {} },
      { id: 2, name: 'Ink', visible: true, locked: false, canvas: {} },
      { id: 3, name: 'Details', visible: true, locked: false, canvas: {} },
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
