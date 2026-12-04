import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { newDraft, editDraft, decodeDraft } from './local-draft-record.ts';
import { openLocalDrafts } from './local-draft-storage.ts';
import { levelBlueprint } from '../shared/machine-levels.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';

const backup: BlueprintBackup = {
  schemaVersion: 1,
  catalogVersion: 1,
  name: 'Offline workshop',
  savedAt: 100,
  level: 0,
  design: levelBlueprint(0),
};
const part = { id: 'ramp-a', kind: 'ramp' as const, x: 300, y: 300, a: 0 };

describe('Kinetic local drafts', () => {
  it('applies the shared edit rules to independent copies without changing the original', () => {
    const draft = newDraft(backup);
    const next = editDraft(draft, { t: 'put', part }, 200)!;
    expect(next.revision).toBe(1);
    expect(next.backup.design.parts).toContainEqual(part);
    expect(draft.backup).toEqual(backup);
    expect(editDraft(next, { t: 'delete', id: 'challenge-ball' }, 300)).toBeUndefined();
    expect(editDraft(next, { t: 'play' }, 300)).toBeUndefined();
    expect(editDraft(next, { t: 'put', part }, 300)).toBeUndefined();
    expect(decodeDraft({ ...next, token: 'secret', won: true })).toEqual(next);
  });

  it('commits edits before returning and restores the latest draft after reopening', async () => {
    const factory = new IDBFactory();
    const db = await openLocalDrafts(factory);
    const draft = await db.create(backup);
    expect(await db.edit(draft.id, 0, { t: 'put', part })).toMatchObject({ kind: 'saved' });
    db.close();
    const reopened = await openLocalDrafts(factory);
    try {
      const restored = await reopened.read(draft.id);
      expect(restored?.revision).toBe(1);
      expect(restored?.backup.design.parts).toContainEqual(part);
      expect(await reopened.remove(draft.id, 0)).toBe(false);
      expect(await reopened.remove(draft.id, 1)).toBe(true);
      expect(await reopened.read(draft.id)).toBeUndefined();
    } finally {
      reopened.close();
    }
  });

  it('rejects concurrent stale edits without destroying a newer draft', async () => {
    const factory = new IDBFactory();
    const a = await openLocalDrafts(factory);
    const b = await openLocalDrafts(factory);
    try {
      const draft = await a.create(backup);
      const outcomes = await Promise.all([
        a.edit(draft.id, 0, { t: 'put', part }),
        b.edit(draft.id, 0, { t: 'put', part: { ...part, id: 'ramp-b' } }),
      ]);
      expect(outcomes.map((outcome) => outcome.kind).toSorted()).toEqual(['conflict', 'saved']);
      expect((await a.read(draft.id))?.revision).toBe(1);
      expect(await b.edit(draft.id, 1, { t: 'delete', id: 'challenge-ball' })).toMatchObject({ kind: 'invalid' });
      expect((await b.read(draft.id))?.revision).toBe(1);
    } finally {
      a.close();
      b.close();
    }
  });

  it('keeps independent drafts and resets mission only after a valid level command', async () => {
    const db = await openLocalDrafts(new IDBFactory());
    try {
      const a = await db.create(backup);
      const b = await db.create(backup);
      expect(a.id).not.toBe(b.id);
      expect(await db.edit(a.id, 0, { t: 'level', level: 1 })).toMatchObject({ kind: 'saved' });
      expect((await db.read(a.id))?.backup.design).toEqual(levelBlueprint(1));
      expect((await db.read(b.id))?.backup).toEqual(backup);
      expect(await db.edit(a.id, 1, { t: 'level', level: Number.MIN_SAFE_INTEGER })).toMatchObject({ kind: 'invalid' });
    } finally {
      db.close();
    }
  });
});
