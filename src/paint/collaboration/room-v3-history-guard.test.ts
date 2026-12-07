import { describe, expect, it } from 'vitest';
import { correctionHistoryFixture } from './room-v3-history-fixture';
import { prepareRoomV3Correction } from './room-v3-prepare-correction';
import { prepareRoomV3HistoryCorrection } from './room-v3-history-command';
import { advanceCorrectionHistory } from './room-v3-history-advance';
import { planCorrectionHistory } from './room-v3-history-plan';
import { readDocumentV3 } from './document-v3-read';
import { transactDocumentV3Correction } from './document-v3-correction-command';
import { v2Id, v2Peer, v2Layer } from './document-v2-fixture';
import { documentV2Roots } from './document-v2-types';
import type * as Y from 'yjs';

describe('Paint v3 correction history conflict guards', () => {
  it('cannot cross a peer edit, even if that peer restores an older identical recipe', async () => {
    const f = await correctionHistoryFixture();
    const a = (await f.prepare(1))!;
    await f.commit(a.draft);
    const b = (await f.prepare(2))!;
    await f.commit(b.draft);
    const history = (await f.journalPort.history())!;
    let revision = f.revision();
    for (const stack of [a.edit.stack, b.edit.stack]) {
      transactDocumentV3Correction(
        f.doc,
        { memberId: v2Peer, role: 'editor', revision },
        { epoch: 1, expectedRevision: revision, target: f.options.target, stack },
        v2Id(200 + revision),
        'peer',
      );
      revision++;
    }
    expect(planCorrectionHistory(history, readDocumentV3(f.doc), f.identity.memberId, 'undo')).toBeNull();
    const next = (await prepareRoomV3Correction({ ...f.options, state: f.state(revision), id: v2Id(300) }))!;
    const restarted = advanceCorrectionHistory(history, next, 'edit');
    expect(restarted.chains[0]!.steps).toHaveLength(1);
    expect(restarted.chains[0]!.steps[0]!.before).toEqual(b.edit.stack);
    f.close();
  });

  it('refuses history on locked targets, stale states, or a viewer session', async () => {
    const f = await correctionHistoryFixture();
    await f.commit((await f.prepare(1))!.draft);
    const history = (await f.journalPort.history())!;
    const state = f.state(f.revision());
    const options = {
      identity: f.identity,
      state,
      history,
      direction: 'undo' as const,
      id: v2Id(301),
      ensureAssets: async () => {},
      assertCurrent: () => {},
    };
    await expect(
      prepareRoomV3HistoryCorrection({
        ...options,
        state: { ...state, member: { ...state.member, role: 'viewer' } },
      }),
    ).rejects.toMatchObject({ code: 'access' });
    await expect(
      prepareRoomV3HistoryCorrection({
        ...options,
        state: { ...state, revision: 1 },
      }),
    ).rejects.toMatchObject({ code: 'conflict' });
    f.doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!.set('locked', true);
    expect(await prepareRoomV3HistoryCorrection({ ...options, state: f.state(f.revision() + 1) })).toBeNull();
    f.close();
  });
});
