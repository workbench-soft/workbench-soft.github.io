import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import { attachRecentDialog } from '../engine/recent-dialog.js';
import type { RecentRowsPort } from './recent-projects-types';
import { recentDialogPortElements } from './recent-dialog-port-fixture';

describe('Paint recent modal bridge', () => {
  it('replays an early open command after native markup is absent', async () => {
    const { trigger } = recentDialogPortElements();
    const target = new EventTarget();
    const onShow = vi.fn();
    const popup = attachRecentDialog({ dialog: null, trigger, close: null, canDismiss: () => true, onShow });
    popup.toggle();
    expect(popup.isOpen()).toBe(false);
    popup.publish(target, {} as RecentRowsPort, vi.fn());
    const receive = vi.fn();
    awaitPaintPort(target, 'recent-dialog', receive);
    const show = vi.fn();
    expect(receive.mock.calls[0][0].register(show)).toBe(true);
    await Promise.resolve();
    expect(show).toHaveBeenCalledExactlyOnceWith(true);
    expect(onShow).toHaveBeenCalledOnce();
    expect(popup.isOpen()).toBe(true);
    popup.dismiss();
    expect(show.mock.calls).toEqual([[true], [false]]);
  });
});
