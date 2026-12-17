import { IDBFactory } from 'fake-indexeddb';
import { vi } from 'vitest';
import { LocalDraftController } from './local-editor-controller.ts';
import { openLocalDrafts } from './local-draft-storage.ts';
import { decodeBackup } from '../shared/machine-blueprint-backup.ts';
import type { LocalDraft } from './local-draft-record.ts';
import type { SaveStatus } from './save-status.ts';

export const backup = () =>
  decodeBackup({
    schemaVersion: 1,
    catalogVersion: 1,
    name: 'Local test',
    savedAt: 1,
    level: -1,
    design: { parts: [], links: [] },
  });
export const part = { id: 'local-ball', kind: 'ball' as const, x: 100, y: 200, a: 0 };
export async function setup(initial = backup()) {
  const factory = new IDBFactory();
  const db = await openLocalDrafts(factory);
  const draft = await db.create(initial);
  const hooks = {
    apply: vi.fn<(draft: LocalDraft) => void>(),
    status: vi.fn<(status: SaveStatus) => void>(),
    notice: vi.fn<(message: string) => void>(),
    changed: vi.fn<() => void>(),
    settled: vi.fn<(edit: object, accepted: boolean) => void>(),
  };
  const controller = new LocalDraftController(draft, () => openLocalDrafts(factory), hooks);
  return { db, draft, hooks, controller, factory };
}
