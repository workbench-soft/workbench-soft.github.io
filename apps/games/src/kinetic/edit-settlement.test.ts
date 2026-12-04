import { describe, expect, it, vi } from 'vitest';
import { observeEditSettlement, emitEditSettlement } from './edit-settlement.ts';
import { groupState } from './group-test-support.ts';
import type { EditSettlement } from './outbox-settlement.ts';

describe('Editor settlement observers', () => {
  it('isolates editor instances, supports disposal and continues after a detached view throws', () => {
    const s = groupState(),
      other = groupState(),
      edit = { t: 'delete-parts', bases: s.design.parts };
    const listener = vi.fn<EditSettlement>(),
      unrelated = vi.fn<EditSettlement>();
    observeEditSettlement(s, () => {
      throw new Error('Detached');
    });
    const dispose = observeEditSettlement(s, listener);
    observeEditSettlement(other, unrelated);
    emitEditSettlement(s, edit, true);
    expect(listener).toHaveBeenCalledExactlyOnceWith(edit, true);
    expect(unrelated).not.toHaveBeenCalled();
    dispose();
    emitEditSettlement(s, edit, false);
    expect(listener).toHaveBeenCalledTimes(1);
    emitEditSettlement(other, edit, false);
    expect(unrelated).toHaveBeenCalledExactlyOnceWith(edit, false);
  });
});
