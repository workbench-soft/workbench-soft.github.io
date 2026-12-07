import { describe, expect, it } from 'vitest';
import { openDB, deleteDB } from 'idb';
import { outboxFixture } from './room-v3-outbox-fixture';
import { correctionHistoryFixture } from './room-v3-history-fixture';
import { openRoomV3Journal } from './room-v3-journal';
import { roomV3DraftKey } from './room-v3-draft';
import { sendRoomV3Correction } from './room-v3-send-correction';
import { maxCorrectionHistorySteps } from './room-v3-history-types';

describe('Paint v3 history storage compatibility and limits', () => {
  it('upgrades the original outbox without losing its unacknowledged correction', async () => {
    const f = await outboxFixture();
    const { draft } = (await f.prepare())!;
    const name = 'paint:history:migration:' + crypto.randomUUID();
    const key = roomV3DraftKey(f.identity);
    const old = await openDB(name, 1, {
      upgrade(db) {
        db.createObjectStore('pending', { keyPath: 'key' });
      },
    });
    await old.put('pending', { key, draft });
    old.close();
    const journal = await openRoomV3Journal(f.identity, name);
    expect((await journal.read())?.draft).toEqual(draft);
    expect(await journal.history()).toBeUndefined();
    const receipt = (await sendRoomV3Correction({ ...f, journal }))!;
    await journal.complete(receipt.id, { epoch: receipt.epoch, revision: receipt.revision });
    expect(await journal.read()).toBeUndefined();
    expect((await journal.history())?.chains[0]?.steps[0]?.id).toBe(draft.commit.id);
    journal.close();
    await deleteDB(name);
    f.doc.destroy();
  });

  it('evicts oldest contiguous steps without inventing an inverse beyond the retained boundary', async () => {
    const f = await correctionHistoryFixture();
    for (let i = 0; i < maxCorrectionHistorySteps + 2; i++) {
      await f.commit((await f.prepare((i % 2) + 1))!.draft);
    }
    const history = (await f.journalPort.history())!;
    expect(history.chains[0]?.steps).toHaveLength(maxCorrectionHistorySteps);
    expect(history.chains[0]?.steps[0]?.revision).toBe(4);
    expect(history.chains[0]?.cursor).toBe(maxCorrectionHistorySteps);
    for (let i = 0; i < maxCorrectionHistorySteps; i++) {
      await f.commit((await f.inverse('undo'))!.draft, 'undo');
    }
    expect(await f.inverse('undo')).toBeNull();
    expect(await f.inverse('redo')).not.toBeNull();
    f.close();
  }, 20_000);
});
