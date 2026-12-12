import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRecentPanel } from '../engine/recent-panel.js';
import { getPaintPort } from '../engine/paint-port-registry.js';
import type { RecentDialogPort } from './recent-dialog-types';
import type { RecentEntry } from './recent-projects-types';
import { recentPanelFixture } from './recent-panel-test-fixture';

afterEach(() => vi.unstubAllGlobals());

async function removalFixture() {
  const { owner, trigger, recovery } = recentPanelFixture();
  const target = { id: 'target', updated: 2 };
  const other = { id: 'other', updated: 1 };
  const load = vi.fn(async (): Promise<RecentEntry[]> => [target, other]);
  const onRemove = vi.fn(async (_id: string) => true);
  const panel = createRecentPanel({
    dialog: null,
    trigger,
    close: null,
    list: null,
    more: null,
    message: null,
    recovery,
    load,
    onOpen: async () => false,
    onRemove,
    onError: vi.fn(),
  });
  const port = getPaintPort<RecentDialogPort>(owner, 'recent-dialog')!;
  port.register(vi.fn());
  panel.toggle();
  await panel.refresh();
  return { panel, port, load, onRemove, target, other };
}

describe('Recent removal transaction and refresh isolation', () => {
  it('keeps a committed removal when refresh rejects and ignores older results', async () => {
    const { panel, port, load, onRemove, target, other } = await removalFixture();
    let finishStale!: (entries: RecentEntry[]) => void;
    load.mockImplementationOnce(() => new Promise((resolve) => (finishStale = resolve)));
    const stale = panel.refresh();
    load.mockRejectedValueOnce(new Error('List unavailable'));
    await port.rows.runAction('remove', target.id);
    finishStale([target, other]);
    await stale;
    expect(onRemove).toHaveBeenCalledWith(target.id);
    expect(panel.has(target.id)).toBe(false);
    expect(panel.has(other.id)).toBe(true);
    expect(port.rows.getState()).toMatchObject({
      entries: [other],
      busy: false,
      message: 'Project removed, but Recent could not refresh. Open Recent to retry.',
    });
    expect(port.canDismiss()).toBe(true);
    load.mockResolvedValueOnce([other]);
    await panel.refresh();
    expect(port.rows.getState()).toMatchObject({ entries: [other], message: '' });
  });

  it('refreshes the remaining entries and reports a committed removal', async () => {
    const { panel, port, load, target, other } = await removalFixture();
    load.mockResolvedValueOnce([other]);
    await port.rows.runAction('remove', target.id);
    expect(panel.has(target.id)).toBe(false);
    expect(port.rows.getState()).toMatchObject({
      entries: [other],
      busy: false,
      message: 'Recent project removed.',
    });
  });

  it('keeps the original row when deletion rejects', async () => {
    const { panel, port, load, onRemove, target, other } = await removalFixture();
    load.mockClear();
    onRemove.mockRejectedValueOnce(new Error('Deletion aborted'));
    await port.rows.runAction('remove', target.id);
    expect(load).not.toHaveBeenCalled();
    expect(panel.has(target.id)).toBe(true);
    expect(port.rows.getState()).toMatchObject({
      entries: [target, other],
      busy: false,
      message: 'Could not remove this project. Try again.',
    });
  });

  it('keeps the original row when deletion is cancelled', async () => {
    const { panel, port, load, onRemove, target, other } = await removalFixture();
    load.mockClear();
    onRemove.mockResolvedValueOnce(false);
    await port.rows.runAction('remove', target.id);
    expect(load).not.toHaveBeenCalled();
    expect(panel.has(target.id)).toBe(true);
    expect(port.rows.getState()).toMatchObject({ entries: [target, other], busy: false, message: 'Removal cancelled.' });
  });
});
