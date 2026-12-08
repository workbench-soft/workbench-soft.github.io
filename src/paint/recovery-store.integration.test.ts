import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { openDB } from 'idb';
import type { RecoveryRecord, RecoveryStore } from './editor/recovery-types.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  deleteRecoveryProject,
  listRecoveryDrafts,
  openRecoveryDatabase,
  runRecoveryTransaction,
  writeRecoveryProject,
} from '../../public/paint/modules/recovery-store.js';

type ReadStore = RecoveryStore<'readonly'>;
type WriteStore = RecoveryStore<'readwrite'>;
type Draft = RecoveryRecord & { name: string };

beforeEach(() => vi.stubGlobal('indexedDB', new IDBFactory()));
afterEach(() => vi.unstubAllGlobals());

describe('Paint recovery database integration', () => {
  it('reads legacy version-one projects without a schema migration', async () => {
    const legacy = await openDB('workbench-paint-recovery', 1, {
      upgrade(db) {
        db.createObjectStore('drafts', { keyPath: 'id' }).createIndex('updated', 'updated');
      },
    });
    await legacy.put('drafts', { id: 'legacy', updated: 1, project: { version: 1 } });
    legacy.close();
    const db = await openRecoveryDatabase();
    try {
      expect(await listRecoveryDrafts(db, 'other')).toEqual([{ id: 'legacy', updated: 1 }]);
      expect(await runRecoveryTransaction(db, 'readonly', (store: ReadStore) => store.get('legacy'))).toEqual({
        id: 'legacy',
        updated: 1,
        project: { version: 1 },
      });
    } finally {
      db.close();
    }
  });

  it('sorts recent projects, excludes the current one, and atomically removes metadata', async () => {
    const db = await openRecoveryDatabase();
    try {
      const save = (id: string, updated: number, name: string) =>
        runRecoveryTransaction(db, 'readwrite', (store: WriteStore) =>
          writeRecoveryProject<Draft>(store, { id, updated, name, project: { version: 1 } }),
        );
      await save('old', 1, 'Old');
      await save('new', 2, 'New');
      expect(await listRecoveryDrafts(db, 'none')).toEqual([
        { id: 'new', updated: 2, name: 'New' },
        { id: 'old', updated: 1, name: 'Old' },
      ]);
      expect(await listRecoveryDrafts(db, 'new')).toEqual([{ id: 'old', updated: 1, name: 'Old' }]);
      await runRecoveryTransaction(db, 'readwrite', (store: WriteStore) => deleteRecoveryProject(store, 'new'));
      expect(await db.get('drafts', 'new')).toBeUndefined();
      expect(await db.get('drafts', 'recent-meta:new')).toBeUndefined();
      expect(await db.get('drafts', 'old')).toBeDefined();
    } finally {
      db.close();
    }
  });

  it('rolls back an incomplete transaction and leaves the prior draft intact', async () => {
    const db = await openRecoveryDatabase();
    try {
      await runRecoveryTransaction(db, 'readwrite', (store: WriteStore) =>
        writeRecoveryProject<Draft>(store, { id: 'keep', updated: 1, name: 'Original' }),
      );
      await expect(
        runRecoveryTransaction(db, 'readwrite', async (store: WriteStore) => {
          await writeRecoveryProject<Draft>(store, { id: 'keep', updated: 2, name: 'Partial' });
          throw Error('Interrupted checkpoint');
        }),
      ).rejects.toThrow('Interrupted checkpoint');
      expect(await listRecoveryDrafts(db, 'none')).toEqual([{ id: 'keep', updated: 1, name: 'Original' }]);
    } finally {
      db.close();
    }
  });
});
