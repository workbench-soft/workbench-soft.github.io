import { describe, expect, it } from 'vitest';
import { planGroupAction } from '../shared/machine-group-actions.ts';
import { actionState, copyCommand, copyPending, groupCommandId } from './group-actions-test-support.ts';
import { forgetGroupCopies, rememberGroupCopies, settleGroupCopies } from './group-action-result.ts';
import { selectionIds, replaceSelection, selectOnly, reconcileSelection, selectionEpoch } from './selection-state.ts';

const ack = { t: 'edit-ack' as const, commandId: groupCommandId, rev: 6 };
function committed() {
  const s = actionState();
  rememberGroupCopies(s, copyCommand());
  s.design = planGroupAction(s.design, -1, copyCommand()).design!;
  s.revision!.rev = 6;
  return s;
}

describe('Confirmed group-copy selection', () => {
  it('requires the exact copies and the acknowledged snapshot, then selects all copies once', () => {
    const s = committed();
    const before = selectionEpoch(s);
    reconcileSelection(
      s,
      s.design.parts.map((part) => part.id),
    );
    expect(selectionEpoch(s)).toBe(before);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(settleGroupCopies(s, copyPending(), ack)).toBe(true);
    expect(selectionIds(s)).toEqual(['copy-a', 'copy-b']);
    expect(s.selected).toBe('copy-a');
    expect(settleGroupCopies(s, copyPending(), ack)).toBe(false);
  });

  it('does not steal an intentionally changed selection even if the original set is selected again', () => {
    const s = committed();
    selectOnly(s, 'c');
    replaceSelection(s, ['a', 'b']);
    expect(settleGroupCopies(s, copyPending(), ack)).toBe(false);
    expect(selectionIds(s)).toEqual(['a', 'b']);
  });

  it('rejects mismatched snapshots, copy settings, actors, commands and rejection receipts', () => {
    for (const mutate of [
      (s: ReturnType<typeof committed>) => {
        s.revision!.rev = 5;
      },
      (s: ReturnType<typeof committed>) => {
        s.design.parts.find((p) => p.id === 'copy-a')!.driveSpeed = 4;
      },
      (s: ReturnType<typeof committed>) => {
        s.design.parts = s.design.parts.filter((p) => p.id !== 'copy-b');
      },
      (s: ReturnType<typeof committed>) => {
        s.member = undefined;
      },
      (s: ReturnType<typeof committed>) => {
        s.phase = 'running';
      },
      (s: ReturnType<typeof committed>) => {
        s.design.links = s.design.links.filter((link) => link.from !== 'copy-a');
      },
    ]) {
      const s = committed();
      mutate(s);
      expect(settleGroupCopies(s, copyPending(), ack)).toBe(false);
      expect(selectionIds(s)).toEqual(['a', 'b']);
    }
    const s = committed();
    expect(settleGroupCopies(s, copyPending(), { ...ack, t: 'edit-reject', reason: 'conflict' })).toBe(false);
    expect(settleGroupCopies(s, copyPending(), ack)).toBe(false);
    expect(settleGroupCopies(committed(), copyPending(), { ...ack, commandId: 'another-command' })).toBe(false);
  });

  it('restores saved copies after reload without inventing transient selection intent', () => {
    const restored = actionState();
    restored.design = planGroupAction(restored.design, -1, copyCommand()).design!;
    restored.revision!.rev = 6;
    selectOnly(restored, 'c');
    expect(settleGroupCopies(restored, copyPending(), ack)).toBe(false);
    expect(selectionIds(restored)).toEqual(['c']);
    const failed = committed();
    forgetGroupCopies(failed);
    expect(settleGroupCopies(failed, copyPending(), ack)).toBe(false);
  });
});
