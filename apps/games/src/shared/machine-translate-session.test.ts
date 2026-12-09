import { describe, expect, it } from 'vitest';
import { LIMIT } from './machine.ts';
import { MEMBER_RECEIPTS_KEY } from '../../worker/machine-edit-receipts.ts';
import { roomState } from '../../worker/machine-room-state.ts';
import { TRANSLATE_ACTOR, translationRoom, richTranslationParts } from '../../worker/machine-translate-fixture.ts';

describe('Authoritative translation commits', () => {
  it('commits 240 moves as one revision, one storage write and one actor receipt', async () => {
    const { session, storage, envelope } = await translationRoom(LIMIT, richTranslationParts(), []);
    const before = structuredClone(session.record);
    const writes = storage.writes;
    expect(await session.versionedEdit(envelope, TRANSLATE_ACTOR)).toMatchObject({
      t: 'edit-ack',
      rev: before.rev + 1,
    });
    expect(storage.writes).toBe(writes + 1);
    expect(session.record.design.parts).toEqual(
      before.design.parts.map((part) => ({ ...part, x: part.x + 10, y: part.y - 5 })),
    );
    expect(session.record.design.links).toEqual(before.design.links);
    expect(storage.last['room-v1']).toEqual(session.record);
    expect(storage.last[MEMBER_RECEIPTS_KEY]).toEqual([
      expect.objectContaining({ actorId: TRANSLATE_ACTOR, commandId: envelope.commandId, rev: before.rev + 1 }),
    ]);
    expect(roomState(session.record, session.sim, 1)).toMatchObject({
      editProtocol: 1,
      editCapabilities: [
        'translate-parts',
        'undo-redo',
        'edit-fragments',
        'group-actions',
        'arrange-parts',
        'part-groups',
        'concurrent-placement',
      ],
    });
  });

  it('rejects unauthenticated envelopes and legacy group edits while keeping ordinary legacy edits usable', async () => {
    const { session, storage, envelope } = await translationRoom();
    const before = structuredClone(session.record);
    const writes = storage.writes;
    expect(await session.edit(envelope.edit)).toBe(false);
    for (const actor of [undefined, 'invalid']) {
      expect(await session.versionedEdit(envelope, actor)).toMatchObject({ reason: 'invalid' });
    }
    expect(session.record).toEqual(before);
    expect(storage.writes).toBe(writes);
    const part = before.design.parts[0];
    expect(await session.edit({ t: 'edit', part: { ...part, x: part.x + 1 } })).toBe(true);
  });

  it('rejects a stale room revision, stale final target and a no-op without changing any part or receipt', async () => {
    const { session, storage, envelope } = await translationRoom();
    const before = structuredClone(session.record);
    const writes = storage.writes;
    const stalePart = structuredClone(envelope);
    stalePart.edit.bases!.at(-1)!.x++;
    for (const [command, reason] of [
      [{ ...envelope, expectedRev: envelope.expectedRev - 1 }, 'conflict'],
      [stalePart, 'invalid'],
      [{ ...envelope, edit: { ...envelope.edit, dx: 0, dy: 0 } }, 'invalid'],
    ] as const)
      expect(await session.versionedEdit(command, TRANSLATE_ACTOR)).toMatchObject({ reason });
    expect(session.record).toEqual(before);
    expect(storage.writes).toBe(writes);
    expect(storage.values.has(MEMBER_RECEIPTS_KEY)).toBe(false);
  });

  it('rejects the whole translation while the simulation is running', async () => {
    const { session, storage, envelope } = await translationRoom();
    const before = structuredClone(session.record);
    const writes = storage.writes;
    session.sim.running = true;
    expect(await session.versionedEdit(envelope, TRANSLATE_ACTOR)).toMatchObject({ reason: 'invalid' });
    expect(session.record).toEqual(before);
    expect(storage.writes).toBe(writes);
    session.sim.running = false;
  });
});
