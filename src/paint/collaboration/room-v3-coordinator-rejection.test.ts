import { expect, it } from 'vitest';
import { coordinatorGenerationFixture } from './room-v3-coordinator-generation-fixture';
import { getEditorStatus } from './editor-status';
import { openRoomV3Journal } from './room-v3-journal';
import { v2Id } from './document-v2-fixture';

const selection = { epoch: 1, revision: 3, currentEpoch: 2, currentRevision: 4 };

it.each(['proven', 'unknown'] as const)(
  'handles %s stale replacement outcomes without losing the original',
  async (mode) => {
    const f = await coordinatorGenerationFixture('editor');
    const { port } = f.coordinator;
    const status = getEditorStatus(f.target);
    const journal = await openRoomV3Journal(
      { origin: f.record.origin, room: f.record.room, memberId: f.record.member!.id },
      f.options.journalName,
    );
    try {
      await port.resume!(f.record.id);
      const checkpoint = await journal.latestCheckpoint();
      const histories = await journal.histories();
      f.rejectReplacement(mode);
      await expect(port.restoreGeneration!(1, selection)).rejects.toMatchObject({ status: 409 });
      const entry = (await journal.readGeneration())!;
      expect(entry.receipt).toBeUndefined();
      expect(!!entry.rejected).toBe(mode === 'proven');
      await status.leave();
      const requestId = entry.draft.request.id;
      const requests = [...f.networkRequests];
      expect((await port.recoveries!())[0]?.generationDraft).toMatchObject({
        requestId,
        retryable: mode === 'unknown',
        discardable: mode === 'proven',
        rejected: mode === 'proven',
      });
      await expect(port.discardGenerationDraft!(f.record.id, v2Id(99))).rejects.toMatchObject({ code: 'conflict' });
      await port.recoverGenerationDraft!(f.record.id);
      expect(status.getSnapshot()).toMatchObject({ replacementDraft: true, role: 'viewer' });
      await status.exportProject();
      await status.leave();
      if (mode === 'unknown') {
        await expect(port.discardGenerationDraft!(f.record.id, requestId)).rejects.toMatchObject({ code: 'conflict' });
        expect(await journal.readGeneration()).toEqual(entry);
      } else {
        await expect(port.retryGeneration!(f.record.id)).rejects.toMatchObject({ code: 'conflict' });
        await expect(journal.acknowledgeGeneration({ id: requestId, epoch: 3, revision: 5 })).rejects.toMatchObject({
          code: 'conflict',
        });
        await port.discardGenerationDraft!(f.record.id, requestId);
        expect(await journal.readGeneration()).toBeUndefined();
        expect((await port.recoveries!())[0]?.generationDraft).toBeUndefined();
      }
      expect(f.networkRequests).toEqual(requests);
      expect(await journal.latestCheckpoint()).toEqual(checkpoint);
      expect(await journal.histories()).toEqual(histories);
      if (mode === 'proven') {
        await port.resume!(f.record.id);
        expect(port.getSnapshot()).toMatchObject({ mode: 'shared', epoch: 2, role: 'editor' });
        expect((await journal.latestCheckpoint())?.revision).toBe(5);
        expect(f.requests).toHaveLength(1);
      }
    } finally {
      journal.close();
      await f.close();
    }
  },
);
