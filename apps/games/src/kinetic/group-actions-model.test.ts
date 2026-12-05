import { describe, expect, it } from 'vitest';
import { groupActionModel, groupActionPlan } from './group-action-plan.ts';
import { partActionModel } from './part-action-model.ts';
import { actionState } from './group-actions-test-support.ts';
import { WORLD } from '../shared/machine.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

describe('Atomic group action availability and plans', () => {
  it('enables both group actions without enabling single-part rotation', () => {
    const s = actionState();
    expect(partActionModel(s, 'saved')).toMatchObject({
      group: true,
      canChange: false,
      canDuplicate: true,
      canDelete: true,
    });
    const planned = groupActionPlan(s, 'duplicate', 'saved');
    expect(planned.command).toMatchObject({ t: 'duplicate-parts', bases: s.design.parts.slice(0, 2), dx: 24, dy: 24 });
    expect(s.design.parts).toHaveLength(3);
    expect(s.design.links).toHaveLength(1);
  });

  it('clamps one common offset so the geometry never deforms at a boundary', () => {
    const s = actionState();
    s.design.parts[0].x = WORLD - 60;
    s.design.parts[1].x = WORLD - 4;
    expect(groupActionPlan(s, 'duplicate', 'saved').command).toMatchObject({ dx: 4, dy: 24 });
    expect(s.design.parts[1].x - s.design.parts[0].x).toBe(56);
  });

  it('explains connection, membership, capability, phase and pending-storage blockers', () => {
    const s = actionState();
    for (const [change, reason] of [
      [{ connected: false }, 'Reconnect'],
      [{ member: undefined }, 'membership'],
      [{ member: { participantId: 'viewer', role: 'viewer' as const } }, 'View-only'],
      [{ phase: 'paused' as const }, 'Reset'],
      [{ running: true }, 'Reset'],
      [{ revision: { rev: 5, editProtocol: 1, editCapabilities: ['translate-parts'] } }, 'unavailable'],
    ] as const) {
      const model = groupActionModel({ ...s, ...change }, 'saved');
      expect(model).toMatchObject({ canDuplicate: false, canDelete: false });
      expect(model.duplicateReason).toContain(reason);
    }
    for (const status of [undefined, 'loading', 'saving', 'waiting', 'error'] as const)
      expect(groupActionModel(s, status)).toMatchObject({ canDuplicate: false, canDelete: false });
    for (const status of ['saved', 'conflict', 'rejected'] as const)
      expect(groupActionModel(s, status)).toMatchObject({ canDuplicate: true, canDelete: true });
  });

  it('rejects incomplete or locked selections and retains deletion when copying exceeds capacity', () => {
    const s = actionState();
    s.selectedIds.add('missing');
    expect(groupActionPlan(s, 'delete', 'saved').reason).toContain('existing editable parts');
    s.selectedIds.delete('missing');
    s.design.parts.push(part('challenge-floor', 'beam', 1, 1));
    s.selectedIds.add('challenge-floor');
    expect(groupActionPlan(s, 'duplicate', 'saved').reason).toContain('Locked mission parts');
    s.selectedIds.delete('challenge-floor');
    s.design.parts.push(...Array.from({ length: 235 }, (_, i) => part('extra-' + i, 'ball', 300 + i, 300)));
    expect(groupActionModel(s, 'saved')).toMatchObject({ canDuplicate: false, canDelete: true });
    expect(groupActionPlan(s, 'duplicate', 'saved').reason).toContain('inventory or room capacity');
  });
});
