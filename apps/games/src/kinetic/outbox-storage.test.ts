import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { openOutbox } from './outbox-storage.ts';
import { pendingEdit } from './outbox-recovery.ts';
import type { EditEnvelope } from '../shared/machine-edit-envelope.ts';

const room = 'a'.repeat(24);
const actor = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const other = 'dddddddd-dddd-4ddd-dddd-dddddddddddd';
const command: EditEnvelope = {
  t: 'edit-command',
  v: 1,
  commandId: 'cccccccc-cccc-4ccc-cccc-cccccccccccc',
  expectedRev: 5,
  edit: { t: 'put', part: { id: 'ball-1', kind: 'ball', x: 100, y: 100, a: 0 } },
};

describe('Kinetic IndexedDB outbox', () => {
  it('persists the exact pending command across database reopen and removes it only by matching ID', async () => {
    const factory = new IDBFactory();
    const entry = pendingEdit(room, actor, command);
    const first = await openOutbox(factory);
    expect(await first.stage(entry)).toBe(true);
    first.close();
    const reopened = await openOutbox(factory);
    try {
      expect(await reopened.read(room, actor)).toEqual(entry);
      expect(await reopened.settle(room, actor, other)).toBe(false);
      expect(await reopened.read(room, actor)).toEqual(entry);
      expect(await reopened.settle(room, actor, command.commandId)).toBe(true);
      expect(await reopened.read(room, actor)).toBeUndefined();
    } finally {
      reopened.close();
    }
  });

  it('serializes competing tabs without overwriting an unacknowledged command', async () => {
    const factory = new IDBFactory();
    const a = await openOutbox(factory);
    const b = await openOutbox(factory);
    const first = pendingEdit(room, actor, command);
    const second = pendingEdit(room, actor, { ...command, commandId: other });
    try {
      const results = await Promise.all([a.stage(first), b.stage(second)]);
      expect(results.filter(Boolean)).toHaveLength(1);
      const winner = results[0] ? first : second;
      expect(await a.read(room, actor)).toEqual(winner);
      expect(await b.read(room, actor)).toEqual(winner);
      expect(await a.settle(room, actor, winner.command.commandId)).toBe(true);
      expect(await b.stage(second)).toBe(true);
    } finally {
      a.close();
      b.close();
    }
  });

  it('isolates rooms and participants and rejects invalid new records', async () => {
    const factory = new IDBFactory();
    const db = await openOutbox(factory);
    try {
      const entry = pendingEdit(room, actor, command);
      await db.stage(entry);
      expect(await db.read(room, other)).toBeUndefined();
      expect(await db.read('p-' + room, actor)).toBeUndefined();
      expect(await db.stage(pendingEdit('p-' + room, actor, command))).toBe(true);
      expect(await db.stage(pendingEdit(room, other, command))).toBe(true);
      await db.settle(room, actor, command.commandId);
      expect(await db.read('p-' + room, actor)).toBeDefined();
      expect(await db.read(room, other)).toBeDefined();
      await expect(db.stage({ ...entry, schemaVersion: 2 as 1 })).rejects.toThrow('Invalid saved command');
    } finally {
      db.close();
    }
  });
});
