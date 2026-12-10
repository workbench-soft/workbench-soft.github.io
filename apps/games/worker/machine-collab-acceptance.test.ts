import { describe, expect, it } from 'vitest';
import type { EditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import { historyEnvelope, historyRestart, historyRoom } from './machine-history-fixture.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { actors, ball, move } from './machine-collab-fixture.ts';

describe('Kinetic N01 authoritative convergence', () => {
  for (const size of [2, 4, 12]) {
    it(`converges ${size} participants placing parts from one snapshot`, async () => {
      const { session, storage } = await historyRoom();
      const queue = new RoomQueue();
      const start = session.record.rev;
      const commands = actors(size).map((actor, i) => ({
        actor,
        envelope: {
          ...historyEnvelope(session, { t: 'put', part: ball('p' + i, 60 + i * 30) }),
          allowConcurrentPlacement: true as const,
        },
      }));
      const results = await Promise.all(
        commands.map(({ actor, envelope }) => queue.run(() => session.versionedEdit(envelope, actor))),
      );
      expect(results.map((r) => r.t)).toEqual(Array(size).fill('edit-ack'));
      expect(new Set(results.map((r) => r.rev)).size).toBe(size);
      expect(session.record.rev).toBe(start + size);
      const recovered = await historyRestart(storage);
      expect(recovered.record).toEqual(session.record);
      // Every participant retries after a lost acknowledgement: same receipts, no writes.
      const writes = storage.writes;
      const retried = await Promise.all(
        commands.map(({ actor, envelope }) => recovered.versionedEdit(envelope, actor)),
      );
      expect(retried).toEqual(results);
      expect(storage.writes).toBe(writes);
    }, 60_000);
  }

  it('applies 100 sequential edits from alternating participants exactly once', async () => {
    const { session, storage } = await historyRoom();
    const [a, b] = actors(2);
    const sent: { actor: string; envelope: EditEnvelope; rev: number }[] = [];
    for (let i = 1; i <= 100; i++) {
      const actor = i % 2 ? a! : b!;
      const envelope = move(session, 'part-0', 100 + i);
      const result = await session.versionedEdit(envelope, actor);
      expect(result).toMatchObject({ t: 'edit-ack', rev: envelope.expectedRev + 1 });
      sent.push({ actor, envelope, rev: result.rev });
    }
    expect(session.record.design.parts.find((part) => part.id === 'part-0')?.x).toBe(200);
    const recovered = await historyRestart(storage);
    const writes = storage.writes;
    for (const { actor, envelope, rev } of sent)
      expect(await recovered.versionedEdit(envelope, actor)).toEqual({
        t: 'edit-ack',
        commandId: envelope.commandId,
        rev,
      });
    expect(storage.writes).toBe(writes);
    expect(recovered.record).toEqual(session.record);
  }, 60_000);
});
