import { describe, expect, it } from 'vitest';
import { HISTORY_KEY, type HistoryRecord } from '../../worker/machine-history-record.ts';
import { roomWrites } from '../../worker/machine-room-storage.ts';
import { historyRoom, historyDo, historyView, historyRestart } from '../../worker/machine-history-fixture.ts';

describe('History storage compatibility and validation', () => {
  it('clears history after a legacy mirror revision advances without altering the recovered design', async () => {
    const { session, storage } = await historyRoom();
    await historyDo(session, { t: 'delete', id: session.record.design.parts[0].id });
    const design = structuredClone(session.record.design);
    design.parts[0].x += 17;
    storage.values.set('design', design);
    storage.values.set('rev', session.record.rev + 1);
    const recovered = await historyRestart(storage);
    expect(recovered.record.design).toEqual(design);
    expect(historyView(recovered).undoCount).toBe(0);
  });

  it('detects same-revision canonical design drift and a missing journal', async () => {
    const { session, storage } = await historyRoom();
    await historyDo(session, { t: 'delete', id: session.record.design.parts[0].id });
    const changed = structuredClone(session.record);
    changed.design.parts[0].a += 0.4;
    for (const [key, value] of Object.entries(roomWrites(changed))) storage.values.set(key, value);
    expect(historyView(await historyRestart(storage)).undoCount).toBe(0);
    storage.values.delete(HISTORY_KEY);
    const recovered = await historyRestart(storage);
    expect(recovered.record).toEqual(changed);
    expect(historyView(recovered).undoCount).toBe(0);
  });

  it('fails closed on malformed journals while preserving the authoritative blueprint', async () => {
    const { session, storage } = await historyRoom();
    for (const id of ['first', 'second'])
      await historyDo(session, { t: 'put', part: { id, kind: 'ball', x: 300, y: 200, a: 0 } });
    const saved = structuredClone(storage.values.get(HISTORY_KEY)) as HistoryRecord;
    const mutations: ((value: HistoryRecord) => void)[] = [
      (value) => {
        value.schemaVersion = 2 as 1;
      },
      (value) => {
        value.entries[0].actorId = 'invalid';
      },
      (value) => {
        value.entries[0].patch.parts.after[0].index = -1;
      },
      (value) => {
        value.entries[0].patch.parts.after[0].value.x = Infinity;
      },
      (value) => {
        value.entries[1].id = value.entries[0].id;
      },
      (value) => {
        value.entries[0].undone = true;
      },
      (value) => {
        value.entries[0].operation = 'play' as 'put';
      },
      (value) => {
        value.level = -2;
      },
    ];
    for (const mutate of mutations) {
      const corrupt = structuredClone(saved);
      mutate(corrupt);
      storage.values.set(HISTORY_KEY, corrupt);
      const recovered = await historyRestart(storage);
      expect(recovered.record).toEqual(session.record);
      expect(historyView(recovered)).toMatchObject({ undoCount: 0, redoCount: 0 });
    }
    storage.values.set(HISTORY_KEY, saved);
    expect(historyView(await historyRestart(storage)).undoCount).toBe(2);
  });
});
