import { describe, expect, it } from 'vitest';
import type { Command } from './machine-commands.ts';
import { HISTORY_KEY } from '../../worker/machine-history-record.ts';
import { MEMBER_RECEIPTS_KEY } from '../../worker/machine-edit-receipts.ts';
import { historyRoom, historyDo, historyUndo, historyRedo, historyView } from '../../worker/machine-history-fixture.ts';
import { richTranslationParts, translationParts } from '../../worker/machine-translate-fixture.ts';

describe('Authoritative undo/redo', () => {
  it.each(['put', 'edit', 'delete', 'link', 'unlink', 'disconnect', 'translate-parts'])(
    'reverses %s atomically and redoes the same IDs, settings, links and order',
    async (operation) => {
      const parts = translationParts().map((part, index) => ({ ...part, x: 100 + index * 80 }));
      const { session, storage } = await historyRoom({
        parts,
        links: [{ id: 'spring', from: parts[0].id, to: parts[1].id, length: 80 }],
      });
      const before = structuredClone(session.record.design),
        part = before.parts[0];
      const commands: Record<string, Command> = {
        put: { t: 'put', part: { id: 'new-part', kind: 'adjustableTimer', x: 400, y: 220, a: 0.3, delayTicks: 73 } },
        edit: { t: 'edit', base: part, part: { ...part, x: part.x + 10, a: 0.7 } },
        delete: { t: 'delete', id: part.id },
        link: { t: 'link', from: before.parts[1].id, to: before.parts[2].id },
        unlink: { t: 'unlink', id: before.links[0].id },
        disconnect: { t: 'disconnect', id: part.id },
        'translate-parts': { t: 'translate-parts', bases: before.parts.slice(0, 2), dx: 15, dy: -7 },
      };
      expect(await historyDo(session, commands[operation])).toMatchObject({ t: 'edit-ack' });
      const after = structuredClone(session.record.design),
        rev = session.record.rev,
        writes = storage.writes;
      expect(after).not.toEqual(before);
      expect(historyView(session)).toMatchObject({ undoCount: 1, redoCount: 0, undo: { canApply: true } });
      expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack', rev: rev + 1 });
      expect(session.record.design).toEqual(before);
      expect(storage.writes).toBe(writes + 1);
      expect(storage.last['room-v1']).toEqual(session.record);
      expect(storage.last[HISTORY_KEY]).toMatchObject({ rev: rev + 1, entries: [{ undone: true }] });
      expect(storage.last[MEMBER_RECEIPTS_KEY]).toHaveLength(2);
      expect(await historyRedo(session)).toMatchObject({ t: 'edit-ack', rev: rev + 2 });
      expect(session.record.design).toEqual(after);
      expect(historyView(session)).toMatchObject({ undoCount: 1, redoCount: 0 });
    },
  );

  it('restores a maximum-size group with full mechanical settings', async () => {
    const parts = richTranslationParts();
    const { session } = await historyRoom({ parts, links: [] });
    const before = structuredClone(session.record.design);
    expect(await historyDo(session, { t: 'translate-parts', bases: parts, dx: 5, dy: 9 })).toMatchObject({
      t: 'edit-ack',
    });
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
    expect(session.record.design).toEqual(before);
    expect(await historyRedo(session)).toMatchObject({ t: 'edit-ack' });
    expect(session.record.design.parts).toEqual(parts.map((part) => ({ ...part, x: part.x + 5, y: part.y + 9 })));
  });

  it('undoes and redoes successive own operations in stack order', async () => {
    const { session } = await historyRoom();
    const states = [structuredClone(session.record.design)];
    for (const delta of [5, 10, 15]) {
      const base = session.record.design.parts[0];
      await historyDo(session, { t: 'edit', base, part: { ...base, x: base.x + delta } });
      states.push(structuredClone(session.record.design));
    }
    for (let index = 2; index >= 0; index--) {
      expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
      expect(session.record.design).toEqual(states[index]);
    }
    for (let index = 1; index <= 3; index++) {
      expect(await historyRedo(session)).toMatchObject({ t: 'edit-ack' });
      expect(session.record.design).toEqual(states[index]);
    }
  });
});
