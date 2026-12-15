import { beforeEach, describe, expect, it, vi } from 'vitest';
import { performSelectionAction } from './selection-actions.ts';
import { selectionActionState } from './selection-action-test-support.ts';
import { selectionIds, replaceSelection } from './selection-state.ts';
import { selectionActionContext } from './selection-action-context.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { setTool } from './inspector.ts';
import { planGroupAction, type DuplicateParts } from '../shared/machine-group-actions.ts';
import { constructionBlocker } from '../shared/machine-construction-blocker.ts';

vi.mock('./inspector.ts', () => ({ setTool: vi.fn<typeof setTool>(), inspector: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
beforeEach(() => vi.clearAllMocks());

describe('Atomic selection dispatch', () => {
  it('duplicates exact settings and internal links once without changing design or selection optimistically', async () => {
    const s = selectionActionState();
    s.design.links.push({ id: 'external', from: 'b', to: 'c', length: 100 });
    const before = structuredClone(s.design);
    expect(await performSelectionAction(s, 'duplicate')).toBe(true);
    expect(s.send).toHaveBeenCalledOnce();
    const edit = vi.mocked(s.send).mock.calls[0][0] as DuplicateParts;
    expect(edit.t).toBe('duplicate-parts');
    const planned = planGroupAction(before, s.level, edit).design!;
    const parts = planned.parts.slice(before.parts.length),
      links = planned.links.slice(before.links.length);
    expect(parts.map((part) => [part.kind, part.x, part.y, part.a, part.driveSpeed])).toEqual([
      ['gearDrive', 100 + edit.dx, 100 + edit.dy, 0.25, 3],
      ['gearSmall', 156 + edit.dx, 100 + edit.dy, -0.25, undefined],
    ]);
    expect(constructionBlocker(before, parts)).toBeUndefined();
    expect(new Set([...parts, ...links].map((item) => item.id)).size).toBe(3);
    expect(links).toEqual([{ ...before.links[0], id: expect.any(String), from: parts[0].id, to: parts[1].id }]);
    expect(s.design).toEqual(before);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(setTool).toHaveBeenCalledWith(s, 'select');
  });
  it('deletes all selected bases in one command and leaves removal to authoritative state', async () => {
    const s = selectionActionState();
    expect(await performSelectionAction(s, 'delete')).toBe(true);
    expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'delete-parts', bases: s.design.parts.slice(0, 2) });
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(s.design.parts).toHaveLength(3);
  });
  it('refuses stale callbacks and pending commands before cancelling active previews', async () => {
    const s = selectionActionState();
    const context = selectionActionContext(s);
    replaceSelection(s, ['c']);
    expect(await performSelectionAction(s, 'delete', context)).toBe(false);
    rememberSaveStatus(s, 'saving');
    expect(await performSelectionAction(s, 'duplicate')).toBe(false);
    expect(s.send).not.toHaveBeenCalled();
    expect(setTool).not.toHaveBeenCalled();
  });
  it('reports a refused durable stage without selecting unconfirmed IDs', async () => {
    const s = selectionActionState();
    vi.mocked(s.send).mockReturnValue(false);
    expect(await performSelectionAction(s, 'duplicate')).toBe(false);
    expect(selectionIds(s)).toEqual(['a', 'b']);
  });
});
