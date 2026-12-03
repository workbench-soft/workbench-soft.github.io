import { describe, expect, it, vi } from 'vitest';
import { bindNativeLayerControls, layerBlends } from '../../../public/paint/modules/layer-commands.js';

describe('Paint native layer command adapter', () => {
  it('uses the same explicit actions and values as React', () => {
    const add = vi.fn();
    const setBlend = vi.fn();
    const setOpacity = vi.fn();
    const commitOpacity = vi.fn();
    const openLayerFile = vi.fn();
    const openProjectFile = vi.fn();
    const fields = {
      layerAdd: { onclick: () => {} },
      layerFile: { files: [new File(['image'], 'test.png')], value: 'test.png', onchange: () => {} },
      projectFile: { files: [new File(['{}'], 'test.paint.json')], value: 'test.paint.json', onchange: () => {} },
      layerBlend: { value: 'multiply', onchange: () => {} },
      layerOpacity: { value: '25', oninput: () => {}, onchange: () => {}, onblur: () => {} },
    };
    const release = bindNativeLayerControls((id: keyof typeof fields) => fields[id], {
      actions: { layerAdd: add },
      setBlend,
      setOpacity,
      commitOpacity,
      openLayerFile,
      openProjectFile,
    });
    fields.layerAdd.onclick();
    fields.layerBlend.onchange();
    fields.layerOpacity.oninput();
    fields.layerOpacity.onchange();
    fields.layerOpacity.onblur();
    fields.layerFile.onchange();
    fields.projectFile.onchange();
    expect(openLayerFile).toHaveBeenCalledExactlyOnceWith(fields.layerFile.files[0]);
    expect(openProjectFile).toHaveBeenCalledExactlyOnceWith(fields.projectFile.files[0]);
    expect(fields.layerFile.value).toBe('');
    expect(fields.projectFile.value).toBe('');
    release();
    release();
    expect(fields.layerAdd.onclick).toBeNull();
    expect(fields.layerOpacity.onblur).toBeNull();
    expect(fields.projectFile.onchange).toBeNull();
    expect(add).toHaveBeenCalledOnce();
    expect(setBlend).toHaveBeenCalledExactlyOnceWith('multiply');
    expect(setOpacity).toHaveBeenCalledExactlyOnceWith(25);
    expect(commitOpacity).toHaveBeenCalledTimes(2);
    expect(new Set(layerBlends.map((item) => item.value)).size).toBe(16);
    expect(layerBlends[0]).toEqual({ value: 'source-over', label: 'Normal' });
  });
});
