import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import { createUpscaleDialogPort } from '../engine/upscale-dialog-port.js';
import { createUpscaleModelView } from '../engine/upscale-model-view.js';
import { createUpscaleFeedback } from '../engine/upscale-feedback.js';
import { createUpscaleSettings } from '../engine/upscale-settings.js';
import { createUpscaleResultView } from '../engine/upscale-result-state.js';
import { mockUpscaleActions } from './upscale-action-test-fixture';
import type { UpscaleDialogPort } from './upscale-dialog-types';

describe('Paint upscale dialog port', () => {
  it('preserves a pending open without native markup', async () => {
    const dialog = createUpscaleDialogPort(null);
    const target = new EventTarget();
    const show = vi.fn();
    dialog.showModal();
    expect(dialog.open).toBe(true);
    dialog.publish(
      target,
      vi.fn(),
      mockUpscaleActions(),
      { ...createUpscaleModelView(vi.fn()), activate: vi.fn() },
      createUpscaleFeedback(vi.fn()),
      createUpscaleSettings(vi.fn()),
      createUpscaleResultView<HTMLCanvasElement>(vi.fn()),
    );
    awaitPaintPort<UpscaleDialogPort>(target, 'upscale-dialog', (port) => {
      expect(port.register(show)).toBe(true);
    });
    await Promise.resolve();
    expect(show).toHaveBeenCalledExactlyOnceWith(true);
    dialog.close();
    expect(dialog.open).toBe(false);
    expect(show).toHaveBeenLastCalledWith(false);
  });

  it('preserves native behavior until claimed and tracks React open state', () => {
    const native = {
      open: false,
      showModal() {
        this.open = true;
      },
      close() {
        this.open = false;
      },
    };
    const dialog = createUpscaleDialogPort(native);
    dialog.showModal();
    expect(dialog.open).toBe(true);
    dialog.close();
    expect(dialog.open).toBe(false);
    const target = new EventTarget();
    const cancel = vi.fn();
    const show = vi.fn();
    const actions = mockUpscaleActions();
    const modelView = { ...createUpscaleModelView(vi.fn()), activate: vi.fn() };
    const feedback = createUpscaleFeedback(vi.fn());
    const settings = createUpscaleSettings(vi.fn());
    const result = createUpscaleResultView<HTMLCanvasElement>(vi.fn());
    const release = vi.fn();
    dialog.publish(target, cancel, actions, modelView, feedback, settings, result, release);

    const receive = vi.fn();
    awaitPaintPort(target, 'upscale-dialog', receive);
    const port = receive.mock.calls[0][0];
    expect(port.actions).toBe(actions);
    expect(port.modelView).toBe(modelView);
    expect(port.feedback).toBe(feedback);
    expect(port.settings).toBe(settings);
    expect(port.result).toBe(result);
    expect(dialog.isReactOwned()).toBe(false);
    dialog.showModal();
    expect(port.register(show)).toBe(false);
    expect(release).not.toHaveBeenCalled();
    dialog.close();
    expect(port.register(show)).toBe(true);
    expect(port.register(show)).toBe(false);
    expect(dialog.isReactOwned()).toBe(true);
    expect(release).toHaveBeenCalledOnce();
    dialog.showModal();
    dialog.showModal();
    expect(dialog.open).toBe(true);
    expect(native.open).toBe(false);
    expect(show).toHaveBeenCalledExactlyOnceWith(true);
    port.cancel();
    expect(cancel).toHaveBeenCalledOnce();
    dialog.close();
    expect(dialog.open).toBe(false);
    expect(show).toHaveBeenLastCalledWith(false);
  });
});
