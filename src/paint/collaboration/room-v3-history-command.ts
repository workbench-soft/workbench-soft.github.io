import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { readDocumentV3 } from './document-v3-read';
import { readRoomV3State, type RoomV3State } from './room-v3-state';
import { planCorrectionHistory } from './room-v3-history-plan';
import { readCorrectionHistory } from './room-v3-history-read';
import { buildRoomV3CorrectionDraft } from './room-v3-build-correction';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import type { DocumentV2AssetRef } from './document-v2-types';

export async function prepareRoomV3HistoryCorrection(options: {
  identity: RoomV3DraftIdentity;
  state: RoomV3State;
  history: unknown;
  floor?: number;
  direction: 'undo' | 'redo';
  id: string;
  ensureAssets: (snapshot: { assets: Map<string, DocumentV2AssetRef> }) => Promise<void>;
  assertCurrent: () => void;
}) {
  const { identity, assertCurrent, direction } = options;
  assertCurrent();
  const state = readRoomV3State(options.state, {
    ...identity,
    epoch: options.state.epoch,
    revision: options.state.revision,
  });
  if (state.member.role === 'viewer') throw new SharedRoomFailure('access');
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, decodeRoomBytes(state.update, limits.documentBytes));
    const basis = readDocumentV3(doc);
    if (basis.raster.epoch !== state.epoch) throw new SharedRoomFailure('generation');
    const history = readCorrectionHistory(options.history, basis);
    if (history.revision > state.revision) throw new SharedRoomFailure('conflict');
    const plan = planCorrectionHistory(history, basis, identity.memberId, direction, options.floor);
    if (!plan) return null;
    const prepared = buildRoomV3CorrectionDraft(doc, state, identity, plan.target, plan.stack, options.id);
    if (!prepared) throw new SharedRoomFailure('conflict');
    await options.ensureAssets({ assets: prepared.assets });
    assertCurrent();
    return prepared;
  } finally {
    doc.destroy();
  }
}
