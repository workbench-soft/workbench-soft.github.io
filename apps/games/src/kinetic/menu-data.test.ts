import { describe, expect, it } from 'vitest';
import { menuContinue } from './menu-data.ts';
import type { RecentProject } from './recent-project-record.ts';
import { newDraft } from './local-draft-record.ts';
import { starterBlueprint } from './starter-examples.ts';

const recent: RecentProject = {
  schemaVersion: 1,
  room: 'p-' + 'a'.repeat(24),
  rev: 1,
  level: -1,
  won: false,
  lastSeen: 1,
};
const draft = newDraft(starterBlueprint('gravity'), '00000000-0000-4000-8000-000000000001');

describe('Main menu resume', () => {
  it('does not offer a fabricated last workshop', () => {
    expect(menuContinue([], [], 'missing', recent.room)).toBeUndefined();
  });

  it('prefers an existing current local draft, then the last recent room', () => {
    expect(menuContinue([recent], [draft], draft.id, recent.room)).toEqual({ kind: 'draft', id: draft.id });
    expect(menuContinue([recent], [draft], 'missing', recent.room)).toEqual({ kind: 'room', id: recent.room });
    expect(menuContinue([], [draft])).toEqual({ kind: 'draft', id: draft.id });
  });
});
