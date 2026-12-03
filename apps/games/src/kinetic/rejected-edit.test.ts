import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { openOutbox } from './outbox-storage.ts';
import { pendingEdit } from './outbox-recovery.ts';
import { DATABASE, result } from './outbox-idb.ts';
import type { EditEnvelope, EditReject } from '../shared/machine-edit-envelope.ts';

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
const entry = pendingEdit(room, actor, command);
const reject: EditReject = { t: 'edit-reject', commandId: command.commandId, rev: 6, reason: 'conflict' };

describe('Durable rejected edit drafts', () => {
  it('archives a rejected command atomically and restores it after reopening', async () => {
    const factory = new IDBFactory();
    const first = await openOutbox(factory);
    await first.stage(entry);
    expect(await first.settle(room, actor, command.commandId, reject)).toBe(true);
    first.close();
    const db = await openOutbox(factory);
    try {
      expect(await db.read(room, actor)).toBeUndefined();
      expect(await db.readRejected(room, actor)).toEqual([{ identity: room + ':' + actor, entry, receipt: reject }]);
      expect(await db.readRejected(room, other)).toEqual([]);
      expect(await db.readRejected('p-' + room, actor)).toEqual([]);
      expect(await db.settle(room, actor, command.commandId, reject)).toBe(false);
      expect(await db.readRejected(room, actor)).toHaveLength(1);
      expect(await db.stage(pendingEdit(room, actor, { ...command, commandId: other }))).toBe(true);
    } finally {
      db.close();
    }
  });

  it('retains the original pending command when the rejection does not match', async () => {
    const db = await openOutbox(new IDBFactory());
    try {
      await db.stage(entry);
      expect(await db.settle(room, actor, command.commandId, { ...reject, commandId: other })).toBe(false);
      expect(await db.read(room, actor)).toEqual(entry);
      expect(await db.readRejected(room, actor)).toEqual([]);
    } finally {
      db.close();
    }
  });

  it('upgrades a version one database without losing its pending edit', async () => {
    const factory = new IDBFactory();
    const request = factory.open(DATABASE, 1);
    request.addEventListener('upgradeneeded', () => {
      request.result.createObjectStore('pending').put(entry, room + ':' + actor);
    });
    const old = await result(request);
    old.close();
    const db = await openOutbox(factory);
    try {
      expect(await db.read(room, actor)).toEqual(entry);
      expect(await db.readRejected(room, actor)).toEqual([]);
      expect(await db.settle(room, actor, command.commandId, reject)).toBe(true);
      expect(await db.readRejected(room, actor)).toHaveLength(1);
    } finally {
      db.close();
    }
  });
});
