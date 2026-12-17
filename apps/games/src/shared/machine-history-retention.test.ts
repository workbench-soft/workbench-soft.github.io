import { describe, expect, it } from 'vitest';
import { HISTORY_KEY, type HistoryRecord } from '../../worker/machine-history-record.ts';
import { HISTORY_BYTE_LIMIT, boundHistory, historyBytes } from '../../worker/machine-history-limits.ts';
import {
  historyRoom,
  historyDo,
  historyUndo,
  historyView,
  historyRestart,
  historyId,
} from '../../worker/machine-history-fixture.ts';
import { richTranslationParts } from '../../worker/machine-translate-fixture.ts';

describe('Bounded persisted history', () => {
  // 67 sequential edits and undos, each awaiting Web Crypto digests: 946 ms alone, over 5 s under suite load.
  it('retains at most 32 own steps and keeps the newest reversible sequence after restart', async () => {
    const { session, storage } = await historyRoom();
    const start = session.record.design.parts[0].x;
    for (let n = 0; n < 35; n++) {
      const base = session.record.design.parts[0];
      await historyDo(session, { t: 'edit', base, part: { ...base, x: base.x + 1 } });
    }
    const recovered = await historyRestart(storage);
    expect(historyView(recovered).undoCount).toBe(32);
    for (let n = 0; n < 32; n++) expect(await historyUndo(recovered)).toMatchObject({ t: 'edit-ack' });
    expect(recovered.record.design.parts[0].x).toBe(start + 3);
    expect(historyView(recovered)).toMatchObject({ undoCount: 0, redoCount: 32 });
  }, 20_000);

  it('bounds room entries independently of per-author depth', async () => {
    const { session, storage } = await historyRoom();
    await historyDo(session, { t: 'delete', id: session.record.design.parts[0].id });
    const saved = storage.values.get(HISTORY_KEY) as HistoryRecord;
    const entries = Array.from({ length: 150 }, (_, index) => ({
      ...saved.entries[0],
      id: historyId(index + 1),
      actorId: historyId(1000 + (index % 5)),
      rev: index + 1,
    }));
    const bounded = boundHistory({ ...saved, rev: 150, entries });
    expect(bounded.entries).toHaveLength(128);
    expect(bounded.entries[0].rev).toBe(23);
    expect(bounded.entries.at(-1)?.rev).toBe(150);
  });

  it('enforces the exact UTF8 byte bound for mixed small and large entries while retaining newest work', async () => {
    const small = await historyRoom(),
      large = await historyRoom({ parts: richTranslationParts(), links: [] });
    await historyDo(small.session, { t: 'delete', id: small.session.record.design.parts[0].id });
    await historyDo(large.session, { t: 'translate-parts', bases: large.session.record.design.parts, dx: 1, dy: 1 });
    const a = small.storage.values.get(HISTORY_KEY) as HistoryRecord;
    const b = large.storage.values.get(HISTORY_KEY) as HistoryRecord;
    const entries = Array.from({ length: 128 }, (_, index) => ({
      ...(index < 112 ? a.entries[0] : b.entries[0]),
      id: historyId(index + 1),
      actorId: historyId(2000 + (index % 8)),
      rev: index + 1,
    }));
    const original = { ...b, rev: 128, entries };
    expect(historyBytes(original)).toBeGreaterThan(HISTORY_BYTE_LIMIT);
    const bounded = boundHistory(original);
    expect(historyBytes(bounded)).toBeLessThanOrEqual(HISTORY_BYTE_LIMIT);
    expect(bounded.entries.at(-1)?.rev).toBe(128);
    const dropped = entries.find((entry) => entry.rev === bounded.entries[0].rev - 1)!;
    expect(historyBytes({ ...bounded, entries: [dropped, ...bounded.entries] })).toBeGreaterThan(HISTORY_BYTE_LIMIT);
    expect(original.entries).toHaveLength(128);
  });
});
