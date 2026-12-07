import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import { publishLayerControls } from '../engine/layer-controls-port.js';

describe('Paint layer controls port', () => {
  it('publishes opacity and action availability without duplicate notifications', () => {
    const target = new EventTarget();
    const initial = {
      blend: 'source-over',
      opacity: 100,
      canDelete: false,
      canMerge: false,
      canMoveUp: false,
      canMoveDown: false,
    };
    const commands = {
      actions: {
        layerAdd: vi.fn(),
        layerDuplicate: vi.fn(),
        layerRename: vi.fn(),
        layerDelete: vi.fn(),
        layerMerge: vi.fn(),
        layerUp: vi.fn(),
        layerDown: vi.fn(),
      },
      setBlend: vi.fn(),
      setOpacity: vi.fn(),
      commitOpacity: vi.fn(),
      openLayerFile: vi.fn(),
      openProjectFile: vi.fn(),
      blends: [],
    };
    const releaseNative = vi.fn();
    const published = publishLayerControls(target, commands, initial, releaseNative);
    const receive = vi.fn();
    awaitPaintPort(target, 'layer-controls', receive);
    const port = receive.mock.calls[0][0];
    expect(published.isReactOwned()).toBe(false);
    port.claimReact();
    port.claimReact();
    expect(published.isReactOwned()).toBe(true);
    expect(releaseNative).toHaveBeenCalledOnce();
    const listener = vi.fn();
    const stop = port.subscribe(listener);
    published.update({ ...initial });
    expect(listener).not.toHaveBeenCalled();
    published.update({ ...initial, opacity: 40, canDelete: true });
    expect(port.getState()).toMatchObject({ opacity: 40, canDelete: true });
    expect(listener).toHaveBeenCalledOnce();
    port.commands.setOpacity(40);
    expect(commands.setOpacity).toHaveBeenCalledWith(40);
    stop();
    published.update(initial);
    expect(listener).toHaveBeenCalledOnce();
    published.destroy();
  });
});
