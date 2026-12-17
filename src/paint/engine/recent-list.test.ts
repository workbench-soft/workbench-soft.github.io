import { expect, it, vi } from 'vitest';
import { createRecentList } from './recent-list.js';
import type { RecoveryView } from '../ui/recent-projects-types.js';

it('reads focus from the recent list owner document', () => {
  const recentList = { contains: vi.fn(() => false) };
  const ownerDocument = {
    activeElement: null,
    getElementById: vi.fn(() => recentList),
  } as unknown as Document;
  const recovery = {
    claimReact: vi.fn(),
    getSnapshot: () => ({ enabled: false, canReset: false }),
    subscribe: vi.fn(() => () => {}),
    setEnabled: vi.fn(),
    reset: vi.fn(),
  } as unknown as RecoveryView;
  const list = createRecentList(
    null,
    null,
    null,
    vi.fn(async () => {}),
    recovery,
    ownerDocument,
  );

  list.update([{ id: 'project', name: 'Project', updated: 1 }]);

  expect(ownerDocument.getElementById).toHaveBeenCalledWith('recentList');
  expect(recentList.contains).toHaveBeenCalledWith(null);
});
