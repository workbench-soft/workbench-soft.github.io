import { describe, expect, it } from 'vitest';
import { frictionCircuit } from './machine-friction-fixture.ts';
import {
  historyRoom,
  historyDo,
  historyUndo,
  historyRedo,
  historyView,
  historyRestart,
  HISTORY_PEER,
} from '../../worker/machine-history-fixture.ts';

describe('Friction clutch settings in persisted author history', () => {
  it.each([
    { kind: 'lightFrictionClutch', initial: undefined, next: 12.5 },
    { kind: 'heavyFrictionClutch', initial: 7.5, next: 1.25 },
  ] as const)('restores $kind torque edits and both stacks across Worker reconstruction', async (sample) => {
    const design = frictionCircuit();
    design.parts[1] = {
      ...design.parts[1],
      kind: sample.kind,
      ...(sample.initial === undefined ? {} : { clutchTorque: sample.initial }),
    };
    const { session, storage } = await historyRoom(design);
    const before = structuredClone(session.record.design),
      base = before.parts[1];
    expect(await historyDo(session, { t: 'edit', base, part: { ...base, clutchTorque: sample.next } })).toMatchObject({
      t: 'edit-ack',
    });
    const after = {
      parts: before.parts.map((part, i) => (i === 1 ? { ...part, clutchTorque: sample.next } : part)),
      links: before.links,
    };
    expect(session.record.design).toStrictEqual(after);
    expect(historyView(session)).toMatchObject({ undoCount: 1, redoCount: 0, undo: { canApply: true } });

    const recovered = await historyRestart(storage);
    expect(recovered.record.design).toStrictEqual(after);
    expect(historyView(recovered)).toEqual(historyView(session));
    expect(await historyUndo(recovered)).toMatchObject({ t: 'edit-ack' });
    expect(recovered.record.design).toStrictEqual(before);

    const undone = await historyRestart(storage);
    expect(undone.record.design).toStrictEqual(before);
    expect(historyView(undone)).toMatchObject({ undoCount: 0, redoCount: 1, redo: { canApply: true } });
    expect(await historyRedo(undone)).toMatchObject({ t: 'edit-ack' });
    expect(undone.record.design).toStrictEqual(after);
    const redone = await historyRestart(storage);
    expect(redone.record.design).toStrictEqual(after);
    expect(historyView(redone)).toMatchObject({ undoCount: 1, redoCount: 0, undo: { canApply: true } });
    expect(await historyUndo(redone)).toMatchObject({ t: 'edit-ack' });
    expect(redone.record.design).toStrictEqual(before);
  });

  it('retains a torque-only peer conflict after the peer restores the old value and the Worker restarts', async () => {
    const design = frictionCircuit();
    design.parts[1].clutchTorque = 7.5;
    const { session, storage } = await historyRoom(design);
    const original = session.record.design.parts[1];
    expect(
      await historyDo(session, { t: 'edit', base: original, part: { ...original, x: original.x + 10 } }),
    ).toMatchObject({ t: 'edit-ack' });
    for (const clutchTorque of [12.5, 7.5]) {
      const base = session.record.design.parts[1];
      expect(
        await historyDo(session, { t: 'edit', base, part: { ...base, clutchTorque } }, HISTORY_PEER),
      ).toMatchObject({ t: 'edit-ack' });
    }
    const recovered = await historyRestart(storage),
      before = structuredClone(recovered.record),
      writes = storage.writes;
    expect(historyView(recovered).undo).toMatchObject({ canApply: false, reason: 'changed' });
    expect(await historyUndo(recovered)).toMatchObject({ t: 'edit-reject', reason: 'invalid' });
    expect(recovered.record).toStrictEqual(before);
    expect(storage.writes).toBe(writes);
  });
});
