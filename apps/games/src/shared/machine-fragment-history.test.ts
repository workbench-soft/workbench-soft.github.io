import { describe, expect, it } from 'vitest';
import {
  historyRoom,
  historyDo,
  historyUndo,
  historyView,
  historyRestart,
  HISTORY_PEER,
} from '../../worker/machine-history-fixture.ts';
import { fragmentDesign, fragmentInsert } from './machine-fragment-fixture.ts';

describe('Independent fragment history footprints', () => {
  it('undoes a copied group while retaining a peer edit to its original source', async () => {
    const { session } = await historyRoom(fragmentDesign());
    const original = structuredClone(session.record.design),
      command = fragmentInsert();
    expect(await historyDo(session, command)).toMatchObject({ t: 'edit-ack' });
    const base = session.record.design.parts[3];
    expect(
      await historyDo(session, { t: 'edit', base, part: { ...base, clutchTorque: 10 } }, HISTORY_PEER),
    ).toMatchObject({ t: 'edit-ack' });
    expect(historyView(session).undo?.canApply).toBe(true);
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
    original.parts[3].clutchTorque = 10;
    expect(session.record.design).toStrictEqual(original);
  });

  it('permanently blocks whole-group Undo when a peer changes one new member and returns it to its prior state', async () => {
    const { session, storage } = await historyRoom(fragmentDesign()),
      command = fragmentInsert();
    await historyDo(session, command);
    const id = command.fragment.parts[3].id;
    for (const clutchTorque of [10, 7.5]) {
      const base = session.record.design.parts.find((part) => part.id === id)!;
      expect(
        await historyDo(session, { t: 'edit', base, part: { ...base, clutchTorque } }, HISTORY_PEER),
      ).toMatchObject({ t: 'edit-ack' });
    }
    const recovered = await historyRestart(storage),
      before = structuredClone(recovered.record);
    expect(historyView(recovered).undo).toMatchObject({ canApply: false, reason: 'changed' });
    expect(await historyUndo(recovered)).toMatchObject({ reason: 'invalid' });
    expect(recovered.record).toStrictEqual(before);
  });

  it('guards an unselected endpoint of a connection removed by group Delete', async () => {
    const { session } = await historyRoom(fragmentDesign());
    const bases = session.record.design.parts.slice(0, 6);
    expect(await historyDo(session, { t: 'delete-parts', bases })).toMatchObject({ t: 'edit-ack' });
    const base = session.record.design.parts[0];
    expect(await historyDo(session, { t: 'edit', base, part: { ...base, y: base.y + 5 } }, HISTORY_PEER)).toMatchObject(
      { t: 'edit-ack' },
    );
    const before = structuredClone(session.record);
    expect(historyView(session).undo).toMatchObject({ canApply: false, reason: 'changed' });
    expect(await historyUndo(session)).toMatchObject({ reason: 'invalid' });
    expect(session.record).toStrictEqual(before);
  });
});
