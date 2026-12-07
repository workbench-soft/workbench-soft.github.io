import { describe, expect, it } from 'vitest';
import { arrange, ARRANGE_OPERATIONS } from '../src/shared/machine-arrange-fixture.ts';
import { fragmentDesign } from '../src/shared/machine-fragment-fixture.ts';
import {
  historyRoom,
  historyDo,
  historyUndo,
  historyRedo,
  historyView,
  historyRestart,
} from './machine-history-fixture.ts';
import { HISTORY_KEY } from './machine-history-record.ts';
import { MEMBER_RECEIPTS_KEY } from './machine-edit-receipts.ts';
import { richTranslationParts, translationRoom } from './machine-translate-fixture.ts';

describe('Durable atomic selection arrangements', () => {
  it.each(ARRANGE_OPERATIONS)(
    'records $t once and restores exact parts, settings, link lengths and order',
    async (operation) => {
      const { session, storage } = await historyRoom(fragmentDesign());
      const before = structuredClone(session.record.design),
        writes = storage.writes;
      expect(await historyDo(session, arrange(before.parts.slice(0, -1), operation))).toMatchObject({
        t: 'edit-ack',
        rev: 6,
      });
      const after = structuredClone(session.record.design);
      expect(storage.writes).toBe(writes + 1);
      expect(storage.last[HISTORY_KEY]).toMatchObject({ entries: [{ operation: 'arrange-parts', undone: false }] });
      expect(storage.last[MEMBER_RECEIPTS_KEY]).toHaveLength(1);
      expect(after.links).toEqual(before.links);
      const recovered = await historyRestart(storage);
      expect(historyView(recovered).undo).toMatchObject({ label: 'Arrange selection', canApply: true });
      expect(await historyUndo(recovered)).toMatchObject({ t: 'edit-ack', rev: 7 });
      expect(recovered.record.design).toEqual(before);
      expect(await historyRedo(recovered)).toMatchObject({ t: 'edit-ack', rev: 8 });
      expect(recovered.record.design).toEqual(after);
    },
  );
  it('keeps a maximum 240-part rotation bounded and exactly reversible after Worker reconstruction', async () => {
    const parts = richTranslationParts(),
      { session, storage } = await translationRoom(240, parts, []);
    const before = structuredClone(session.record.design);
    expect(await historyDo(session, arrange(parts, { t: 'rotate', angle: Math.PI / 12 }))).toMatchObject({
      t: 'edit-ack',
    });
    const recovered = await historyRestart(storage);
    expect(historyView(recovered).undoCount).toBe(1);
    expect(await historyUndo(recovered)).toMatchObject({ t: 'edit-ack' });
    expect(recovered.record.design).toEqual(before);
  });
});
