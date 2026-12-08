import type { OpenDBCallbacks } from 'idb';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RecoveryDatabase, RecoverySchema } from './editor/recovery-types.js';
import { openRecoveryDatabase } from './engine/recovery-store.js';

const { open } = vi.hoisted(() => ({ open: vi.fn() }));
vi.mock('./vendor/idb/index.js', () => ({ openDB: open }));

function fixture() {
  let callbacks!: OpenDBCallbacks<RecoverySchema>;
  let resolve!: (database: RecoveryDatabase) => void;
  let reject!: (error: Error) => void;
  const close = vi.fn();
  const createIndex = vi.fn();
  const createObjectStore = vi.fn(() => ({ createIndex }));
  const db = { close, createObjectStore } as unknown as RecoveryDatabase;
  open.mockImplementation((_name: string, _version: number, next: OpenDBCallbacks<RecoverySchema>) => {
    callbacks = next;
    return new Promise<RecoveryDatabase>((done, failed) => {
      resolve = done;
      reject = failed;
    });
  });
  return {
    db,
    close,
    createIndex,
    createObjectStore,
    get callbacks() {
      return callbacks;
    },
    done: () => resolve(db),
    fail: (error: Error) => reject(error),
  };
}

beforeEach(() => {
  open.mockReset();
});

describe('Paint canonical recovery database lifecycle', () => {
  it('keeps the existing database name, version, store and index', async () => {
    const f = fixture();
    const unavailable = vi.fn();
    const pending = openRecoveryDatabase(unavailable);
    expect(open).toHaveBeenCalledExactlyOnceWith('workbench-paint-recovery', 1, expect.any(Object));
    f.callbacks.upgrade!(f.db, 0, 1, {} as never, {} as IDBVersionChangeEvent);
    expect(f.createObjectStore).toHaveBeenCalledExactlyOnceWith('drafts', { keyPath: 'id' });
    expect(f.createIndex).toHaveBeenCalledExactlyOnceWith('updated', 'updated');
    f.done();
    expect(await pending).toBe(f.db);
    f.callbacks.blocking!(1, 2, {} as IDBVersionChangeEvent);
    expect(f.close).toHaveBeenCalledOnce();
    expect(unavailable).toHaveBeenCalledOnce();
    f.callbacks.terminated!();
    expect(unavailable).toHaveBeenCalledTimes(2);
  });

  it('closes a late connection after reporting a blocked open', async () => {
    const f = fixture();
    const pending = openRecoveryDatabase();
    f.callbacks.blocked!(0, 1, {} as IDBVersionChangeEvent);
    await expect(pending).rejects.toThrow('Browser storage is blocked.');
    f.done();
    await Promise.resolve();
    expect(f.close).toHaveBeenCalledOnce();
  });

  it('propagates opening failure', async () => {
    const f = fixture();
    const pending = openRecoveryDatabase();
    f.fail(new Error('Storage denied'));
    await expect(pending).rejects.toThrow('Storage denied');
    expect(f.close).not.toHaveBeenCalled();
  });
});
