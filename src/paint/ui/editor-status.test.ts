import { describe, expect, it, vi } from 'vitest';
import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import type { EditorStatusPort } from './editor-status-types';
import { createEditorStatus } from '../engine/editor-status.js';

describe('Paint editor status', () => {
  it('preserves startup values and only notifies the changed indicator', () => {
    const native = vi.fn();
    const view = createEditorStatus(native);
    view.set('dimensions', '960 × 600 px');
    expect(native).toHaveBeenCalledExactlyOnceWith('dimensions', '960 × 600 px');
    const target = new EventTarget();
    view.publish(target);
    const receive = vi.fn<(port: EditorStatusPort) => void>();
    awaitPaintPort(target, 'editor-status', receive);
    const port = receive.mock.calls[0][0];
    expect(port.getValue('dimensions')).toBe('960 × 600 px');
    const dimensions = vi.fn();
    const recovery = vi.fn();
    const stop = port.subscribe('dimensions', dimensions);
    port.subscribe('recoveryStatus', recovery);
    view.set('dimensions', '960 × 600 px');
    view.set('dimensions', '320 × 240 px');
    expect(dimensions).toHaveBeenCalledOnce();
    expect(recovery).not.toHaveBeenCalled();
    view.set('recoveryStatus', 'Saved locally');
    expect(recovery).toHaveBeenCalledOnce();
    expect(native).toHaveBeenCalledOnce();
    stop();
    view.set('dimensions', '640 × 480 px');
    expect(native).toHaveBeenCalledTimes(2);
    expect(dimensions).toHaveBeenCalledOnce();
  });
});
