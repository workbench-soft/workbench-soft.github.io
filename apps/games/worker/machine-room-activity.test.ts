import { describe, expect, it } from 'vitest';
import { decodeReceipts, coversEditRevisions, MEMBER_RECEIPTS_KEY, type EditReceipt } from './machine-edit-receipts.ts';
import { actorLabel, roomActivity } from './machine-room-activity.ts';
import { HISTORY_ACTOR, HISTORY_PEER, historyDo, historyId, historyRoom } from './machine-history-fixture.ts';
import { RESTORE_OP } from '../src/shared/machine-room-records.ts';

const hash = 'a'.repeat(64);
const receipt = (rev: number, extra: Partial<EditReceipt> = {}): EditReceipt => ({
  commandId: historyId(rev),
  fingerprint: hash,
  rev,
  actorId: HISTORY_ACTOR,
  ...extra,
});
const roster = [
  { participantId: HISTORY_PEER, role: 'owner' as const },
  { participantId: HISTORY_ACTOR, role: 'editor' as const },
];
const put = (id: string) => ({ t: 'put', part: { id, kind: 'ball', x: 120, y: 80, a: 0 } }) as const;

describe('Kinetic room activity (N02)', () => {
  it('decodes receipts with and without op and at, and rejects malformed ones', () => {
    const old = receipt(1);
    const current = receipt(2, { op: 'put', at: 1_700_000_000_000 });
    expect(decodeReceipts([old, current], 2, true)).toEqual([old, current]);
    expect(() => decodeReceipts([receipt(1, { op: 'Put <b>' })], 2, true)).toThrow('Invalid Kinetic edit receipts');
    expect(() => decodeReceipts([receipt(1, { at: -1 })], 2, true)).toThrow('Invalid Kinetic edit receipts');
    expect(() => decodeReceipts([receipt(1, { at: 1.5 })], 2, true)).toThrow('Invalid Kinetic edit receipts');
  });

  it('records op and at on the receipt the edit already writes, with no extra row', async () => {
    const { session, storage } = await historyRoom();
    const before = Date.now();
    await historyDo(session, put('new-ball'));
    const keys = Object.keys(storage.last);
    expect(keys.filter((key) => /activity|snapshot/.test(key))).toEqual([]);
    const [saved] = (storage.last[MEMBER_RECEIPTS_KEY] as EditReceipt[]).slice(-1);
    expect(saved).toMatchObject({ actorId: HISTORY_ACTOR, op: 'put', rev: 6 });
    expect(saved!.at).toBeGreaterThanOrEqual(before);
    expect(decodeReceipts(storage.last[MEMBER_RECEIPTS_KEY], 6, true)).toHaveLength(1);
  });

  it('keeps the last 32 entries newest first, with roster labels and no participant ids', () => {
    const receipts = Array.from({ length: 40 }, (_, i) =>
      receipt(i + 1, { op: 'move', at: 1000 + i, actorId: i % 2 ? HISTORY_ACTOR : HISTORY_PEER }),
    );
    const view = roomActivity(receipts, roster, HISTORY_ACTOR);
    expect(view).toHaveLength(32);
    expect(view[0]).toEqual({ who: 2, role: 'editor', self: true, op: 'move', rev: 40, at: 1039 });
    expect(view[1]).toEqual({ who: 1, role: 'owner', op: 'move', rev: 39, at: 1038 });
    expect(view.at(-1)?.rev).toBe(9);
    const text = JSON.stringify(view);
    expect(text).not.toContain(HISTORY_ACTOR);
    expect(text).not.toContain(HISTORY_PEER);
  });

  it('labels guests, former members and legacy receipts', () => {
    const legacy: EditReceipt = { commandId: historyId(1), fingerprint: hash, rev: 1 };
    expect(roomActivity([legacy], roster)).toEqual([{ who: 0, op: 'edit', rev: 1 }]);
    expect(actorLabel(roster, historyId(9))).toEqual({ who: 0, former: true });
    expect(actorLabel(undefined, HISTORY_ACTOR)).toEqual({ who: 0 });
  });

  it('never lets a restore receipt admit a concurrent placement', () => {
    const edits = [receipt(6, { op: 'put' }), receipt(7, { op: 'put' })];
    expect(coversEditRevisions(edits, 5, 7)).toBe(true);
    expect(coversEditRevisions([edits[0]!, receipt(7, { op: RESTORE_OP })], 5, 7)).toBe(false);
  });
});
