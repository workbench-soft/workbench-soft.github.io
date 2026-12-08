import * as Y from 'yjs';
import type { GenerationList, Role } from '../../../apps/paint/src/protocol';
import { roomV3Fixture, member } from './room-v3-fixture';
import { v2Id, v2Layer, v2LayerValue, v2Operations } from './document-v2-fixture';
import { initialRoomDocumentV2 } from './room-project-document-v2';
import { initializeDocumentV3Corrections } from './document-v3-correction-command';

export async function restoreArtwork(role: Role) {
  const f = await roomV3Fixture();
  f.edit(1);
  v2Operations(f.doc).push([
    {
      id: v2Id(91),
      author: member.id,
      epoch: 1,
      layerId: v2Layer,
      kind: 'patch',
      patch: { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(20, 21, 22, 255) }] },
    },
  ]);
  const actor = { ...member, role };
  const retained = { ...f.state(3), member: actor };
  const current = new Y.Doc();
  Y.applyUpdate(current, initialRoomDocumentV2({ version: 1, width: 4, height: 2 }, [v2LayerValue()], 2));
  initializeDocumentV3Corrections(current);
  const listing: GenerationList = {
    v: 1,
    epoch: 2,
    revision: 4,
    retained: [
      { epoch: 1, revision: 3, expiresAt: Date.now() + 60_000, reason: 'checkpoint', width: 4, height: 2, layers: 1 },
    ],
  };
  return { f, actor, retained, current, listing };
}
