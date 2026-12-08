import { expect } from 'vitest';
import { outboxFixture } from './room-v3-outbox-fixture';
import { prepareRoomV3Correction } from './room-v3-prepare-correction';
import { prepareRoomV3HistoryCorrection } from './room-v3-history-command';
import { sendRoomV3Correction } from './room-v3-send-correction';
import { v2Id } from './document-v2-fixture';
import type { CorrectionHistoryMode } from './room-v3-history-types';
import type { RoomV3CorrectionDraft } from './room-v3-draft';

export async function correctionHistoryFixture() {
  const f = await outboxFixture();
  let journal = await f.journal();
  let sequence = 100;
  const ensureAssets = async ({ assets }: { assets: ReadonlyMap<string, unknown> }) => {
    for (const digest of assets.keys()) await f.read(digest);
  };
  async function prepare(exposure: number, target = f.options.target) {
    const correction = structuredClone(f.local);
    correction.records[0]!.recipe.values.exposure = exposure;
    return prepareRoomV3Correction({
      ...f.options,
      state: f.state(f.revision()),
      correction,
      target,
      id: v2Id(++sequence),
    });
  }
  async function inverse(direction: 'undo' | 'redo') {
    return prepareRoomV3HistoryCorrection({
      identity: f.identity,
      state: f.state(f.revision()),
      history: await journal.history(),
      direction,
      id: v2Id(++sequence),
      ensureAssets,
      assertCurrent: () => {},
    });
  }
  async function commit(draft: RoomV3CorrectionDraft, mode: CorrectionHistoryMode = 'edit') {
    await journal.enqueue(draft, mode);
    const receipt = await sendRoomV3Correction({ ...f, journal });
    expect(receipt).toBeTruthy();
    await journal.complete(receipt!.id, { epoch: receipt!.epoch, revision: receipt!.revision });
    return receipt!;
  }
  return {
    ...f,
    prepare,
    inverse,
    commit,
    get journalPort() {
      return journal;
    },
    async reopen() {
      journal.close();
      journal = await f.journal();
    },
    close() {
      journal.close();
      f.doc.destroy();
    },
  };
}
