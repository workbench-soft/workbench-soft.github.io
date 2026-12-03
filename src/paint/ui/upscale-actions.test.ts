import { describe, expect, it, vi } from 'vitest';
import { bindNativeUpscaleActions, dispatchUpscaleAction } from '../../../public/paint/modules/upscale-actions.js';

describe('Paint upscale action routing', () => {
  it('routes every fixed action exactly once and ignores unrelated or duplicate events', () => {
    const actions = {
      setOption: vi.fn(),
      downloadAll: vi.fn(),
      cancelDownload: vi.fn(),
      persist: vi.fn(),
      deleteRuntime: vi.fn(),
      close: vi.fn(),
      compare: vi.fn(),
      save: vi.fn(),
      use: vi.fn(),
      start: vi.fn(),
    };
    for (const [id, key] of [
      ['modelDownloadAll', 'downloadAll'],
      ['modelDownloadCancel', 'cancelDownload'],
      ['modelPersist', 'persist'],
      ['runtimeDelete', 'deleteRuntime'],
      ['upscaleClose', 'close'],
      ['upscaleCompare', 'compare'],
      ['upscaleSave', 'save'],
      ['upscaleUse', 'use'],
    ] as const) {
      dispatchUpscaleAction(actions, 'click', id);
      expect(actions[key]).toHaveBeenCalledOnce();
    }
    for (const id of ['seedvr2Resolution', 'seedvr2Maximum']) {
      dispatchUpscaleAction(actions, 'input', id, '2048');
      dispatchUpscaleAction(actions, 'change', id, '2048');
    }
    for (const id of ['seedvr2Half', 'upscaleModel', 'upscaleFactor']) {
      dispatchUpscaleAction(actions, 'input', id, '2048');
      const value = id === 'seedvr2Half' ? false : id === 'upscaleModel' ? 'general' : '2';
      dispatchUpscaleAction(actions, 'change', id, value);
    }
    dispatchUpscaleAction(actions, 'click', 'constructor');
    dispatchUpscaleAction(actions, 'click', 'upscaleStart');
    expect(actions.setOption.mock.calls).toEqual([
      ['resolution', '2048'],
      ['maximum', '2048'],
      ['half', false],
      ['model', 'general'],
      ['factor', '2'],
    ]);
    expect(actions.start).not.toHaveBeenCalled();
  });

  it('prevents native submission and delegates to the shared start action', () => {
    const form = new EventTarget();
    const start = vi.fn();
    const release = bindNativeUpscaleActions(form, { start });
    const event = new Event('submit', { cancelable: true });
    form.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(start).toHaveBeenCalledOnce();
    release();
    release();
    const detached = new Event('submit', { cancelable: true });
    form.dispatchEvent(detached);
    expect(detached.defaultPrevented).toBe(false);
    expect(start).toHaveBeenCalledOnce();
  });
});
