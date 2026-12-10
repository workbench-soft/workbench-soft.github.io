import { describe, expect, it } from 'vitest';
import { policyRoom } from './machine-room-policy-fixture.ts';
import { historyEnvelope } from './machine-history-fixture.ts';
import { RECEIPT_LIMIT, type EditReceipt } from './machine-edit-receipts.ts';
import { receiptHorizon } from './machine-room-resume.ts';
import { runEnvelope } from './machine-run-control-fixture.ts';
import { RESUME_LIMIT } from '../src/shared/machine-resume.ts';

const put = (id: string) => ({ t: 'put', part: { id, kind: 'ball', x: 120, y: 80, a: 0 } }) as const;
const resume = (pending: string[], extra = {}) => ({ t: 'resume', v: 1, lastRev: 5, pending, ...extra });
const actorOf = (ws: WebSocket) => (ws.deserializeAttachment() as { member: { participantId: string } }).member;

describe('Kinetic resume handshake (PRG-S02)', () => {
  it('answers committed and unknown commands from memory without a storage write', async () => {
    const room = await policyRoom();
    const actor = actorOf(room.editor).participantId;
    const committed = historyEnvelope(room.session, put('a'));
    await room.send(room.editor, committed);
    const run = runEnvelope(room.session, { t: 'step', expectedTick: 0 });
    await room.send(room.editor, run);
    const lost = crypto.randomUUID();
    const writes = room.storage.writes;
    await room.send(room.editor, resume([committed.commandId, lost, run.commandId]));
    expect(room.storage.writes).toBe(writes);
    expect(room.last(room.editor)).toEqual({
      t: 'receipts',
      v: 1,
      rev: room.session.record.rev,
      receipts: [
        { commandId: committed.commandId, rev: 6, status: 'committed' },
        { commandId: lost, status: 'unknown' },
        { commandId: run.commandId, rev: expect.any(Number), status: 'committed' },
      ],
      horizonRev: 0,
    });
    expect(room.session.receipts.some((entry) => entry.actorId === actor)).toBe(true);
  });

  it('keeps receipts private to the actor that sent the command', async () => {
    const room = await policyRoom();
    const command = historyEnvelope(room.session, put('a'));
    await room.send(room.editor, command);
    await room.send(room.owner, resume([command.commandId]));
    expect(room.last(room.owner)).toMatchObject({ receipts: [{ commandId: command.commandId, status: 'unknown' }] });
  });

  it('sends viewers only the snapshot they ask for', async () => {
    const room = await policyRoom();
    room.sent.length = 0;
    await room.send(room.viewer, resume([crypto.randomUUID()]));
    expect(room.sent).toEqual([]);
    await room.send(room.viewer, resume([], { snapshot: true }));
    expect(room.sent).toEqual([]);
    expect(room.states.count).toBe(1);
  });

  it('ignores malformed or oversized requests', async () => {
    const room = await policyRoom();
    room.sent.length = 0;
    const many = Array.from({ length: RESUME_LIMIT + 1 }, () => crypto.randomUUID());
    const id = crypto.randomUUID();
    for (const bad of [
      resume(many),
      resume(['x']),
      resume([id, id]),
      { ...resume([]), lastRev: -1 },
      resume([], { v: 2 }),
    ])
      await room.send(room.editor, bad);
    expect(room.sent).toEqual([]);
    expect(room.states.count).toBe(0);
  });

  it('moves the horizon once the member journal is full', () => {
    const actorId = crypto.randomUUID();
    const entry = (rev: number): EditReceipt => ({
      commandId: crypto.randomUUID(),
      fingerprint: '0'.repeat(64),
      rev,
      actorId,
    });
    const partial = Array.from({ length: RECEIPT_LIMIT - 1 }, (_, i) => entry(i + 1));
    expect(receiptHorizon(partial)).toBe(0);
    const full = Array.from({ length: RECEIPT_LIMIT }, (_, i) => entry(i + 40));
    expect(receiptHorizon(full)).toBe(39);
    expect(receiptHorizon([...full, { ...entry(2), actorId: undefined }])).toBe(39);
  });
});
