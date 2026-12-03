import { describe, expect, it, vi } from 'vitest';
import { bindNativeLayerControls, layerBlends } from '../../../public/paint/modules/layer-commands.js';

describe('Paint native layer command adapter', () => {
  it('uses the same explicit actions and values as React', () => {
    const add = vi.fn();
    const setBlend = vi.fn();
    const setOpacity = vi.fn();
    const commitOpacity = vi.fn();
    const fields = {
      layerAdd: { onclick: () => {} },
      layerBlend: { value: 'multiply', onchange: () => {} },
      layerOpacity: { value: '25', oninput: () => {}, onchange: () => {}, onblur: () => {} },
    };
    bindNativeLayerControls((id: keyof typeof fields) => fields[id], {
      actions: { layerAdd: add },
      setBlend,
      setOpacity,
      commitOpacity,
    });
    fields.layerAdd.onclick();
    fields.layerBlend.onchange();
    fields.layerOpacity.oninput();
    fields.layerOpacity.onchange();
    fields.layerOpacity.onblur();
    expect(add).toHaveBeenCalledOnce();
    expect(setBlend).toHaveBeenCalledExactlyOnceWith('multiply');
    expect(setOpacity).toHaveBeenCalledExactlyOnceWith(25);
    expect(commitOpacity).toHaveBeenCalledTimes(2);
    expect(new Set(layerBlends.map((item) => item.value)).size).toBe(16);
    expect(layerBlends[0]).toEqual({ value: 'source-over', label: 'Normal' });
  });
});
