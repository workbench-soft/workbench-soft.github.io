import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRecentPanel } from '../engine/recent-panel.js';
import { createRecentList } from '../engine/recent-list.js';
import { positionRecentDialog } from '../engine/recent-dialog-position.js';
import { getPaintPort } from '../engine/paint-port-registry.js';
import type { RecentDialogPort } from './recent-dialog-types';
import type { RecentEntry } from './recent-projects-types';
import { recentPanelFixture } from './recent-panel-test-fixture';

afterEach(() => vi.unstubAllGlobals());

describe('Paint recent project state', () => {
  it('uses 40-row pages and guards expansion during an action', () => {
    const { owner, recovery } = recentPanelFixture();
    const view = createRecentList(
      null,
      null,
      null,
      vi.fn(async () => {}),
      recovery,
      owner as unknown as Document,
    );
    const entries = Array.from({ length: 101 }, (_, i) => ({ id: String(i), updated: i }));
    view.update(entries);
    expect(view.rows.getState().entries).toHaveLength(40);
    view.expand();
    expect(view.rows.getState().entries).toHaveLength(80);
    view.setBusy(true);
    view.expand();
    expect(view.rows.getState().entries).toHaveLength(80);
    view.setBusy(false);
    view.expand();
    expect(view.rows.getState()).toMatchObject({ entries, hasMore: false });
    view.reset();
    view.update(entries);
    expect(view.rows.getState().entries).toHaveLength(40);
  });

  it('ignores stale refreshes and prevents concurrent actions or dismissal', async () => {
    const { owner, trigger, recovery } = recentPanelFixture();
    const requests: ((entries: RecentEntry[]) => void)[] = [];
    let finish!: (success: boolean) => void;
    const onOpen = vi.fn(() => new Promise<boolean>((resolve) => (finish = resolve)));
    const panel = createRecentPanel({
      dialog: null,
      trigger,
      close: null,
      list: null,
      more: null,
      message: null,
      recovery,
      load: () => new Promise((resolve) => requests.push(resolve)),
      onOpen,
      onRemove: async () => false,
      onError: vi.fn(),
    });
    const port = getPaintPort<RecentDialogPort>(owner, 'recent-dialog')!;
    const show = vi.fn();
    expect(port.register(show)).toBe(true);
    expect(port.getTrigger()).toBe(trigger);
    panel.toggle();
    const newest = panel.refresh();
    requests[1]([{ id: 'new', updated: 2 }]);
    await newest;
    requests[0]([{ id: 'old', updated: 1 }]);
    await Promise.resolve();
    expect(panel.has('new')).toBe(true);
    expect(panel.has('old')).toBe(false);
    const pending = port.rows.runAction('open', 'new');
    expect(port.canDismiss()).toBe(false);
    port.requestClose();
    expect(panel.isOpen()).toBe(true);
    await port.rows.runAction('open', 'new');
    expect(onOpen).toHaveBeenCalledOnce();
    finish(true);
    await pending;
    expect(panel.isOpen()).toBe(false);
    expect(port.canDismiss()).toBe(true);
    expect(show.mock.calls).toEqual([[true], [false]]);
  });

  it('clamps the recent dialog to the viewport', () => {
    vi.stubGlobal('innerWidth', 300);
    vi.stubGlobal('innerHeight', 200);
    const trigger = { getBoundingClientRect: () => ({ left: 280, bottom: 190 }) } as unknown as HTMLElement;
    const dialog = { offsetWidth: 150, style: {} } as HTMLElement;
    positionRecentDialog(dialog, trigger);
    expect(dialog.style).toEqual({ left: '142px', top: '120px', maxHeight: '72px' });
  });
});
