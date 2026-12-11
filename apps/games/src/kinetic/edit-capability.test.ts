import { describe, expect, it } from 'vitest';
import { capabilityNotice, editCapability } from './edit-capability.ts';

const notice = (t: string) => capabilityNotice(editCapability({ t, ids: ['a'] }) ?? '');

describe('capabilityNotice', () => {
  it('names the blocked action for each capability a room can lack', () => {
    expect(notice('duplicate-parts')).toContain('Group duplication and deletion');
    expect(notice('delete-parts')).toContain('Group duplication and deletion');
    expect(notice('translate-parts')).toContain('Group movement');
    expect(notice('history-undo')).toContain('Undo and redo');
    expect(capabilityNotice('edit-fragments')).toContain('Group editing');
  });
});
