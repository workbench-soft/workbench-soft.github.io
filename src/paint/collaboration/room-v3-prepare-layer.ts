import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes, encodeRoomBytes } from './room-bytes';
import { documentV2Roots } from './document-v2-types';
import { requireLayerWriter, type LayerFieldEdit } from './document-v3-layer-fields';
import { admitRoomV3LayerDraft, type RoomV3LayerDraft } from './room-v3-layer-draft';
import type { V3ResultInput } from './room-v3-result-inverse';
import { readRoomV3State, type RoomV3State } from './room-v3-state';
import { roomV3DraftKey, type RoomV3DraftIdentity } from './room-v3-draft';

export type V3LayerInput = {
  epoch: number;
  revision: number;
  fields: readonly LayerFieldEdit[];
  result?: V3ResultInput;
};

function applyLayerFields(doc: Y.Doc, fields: readonly LayerFieldEdit[]) {
  const layers = doc.getMap<Y.Map<unknown>>(documentV2Roots.layers);
  for (const { layerId, field, value } of fields) {
    const layer = layers.get(layerId);
    if (!layer?.has(field)) throw new SharedRoomFailure('conflict');
    layer.set(field, value);
  }
}

// A refused edit keeps the room connected. Other failures take it offline.
function requireAdmitted(draft: RoomV3LayerDraft, identity: RoomV3DraftIdentity) {
  try {
    admitRoomV3LayerDraft(draft, identity);
  } catch (error) {
    if (error instanceof SharedRoomFailure) throw error;
    throw new SharedRoomFailure('conflict');
  }
}

type PrepareOptions<Input> = {
  identity: RoomV3DraftIdentity;
  state: RoomV3State;
  input: Input;
  id: string;
  assertCurrent: () => void;
};
export const prepareRoomV3Layer = (options: PrepareOptions<V3LayerInput>) =>
  buildRoomV3LayerDraft(options, (doc) => {
    const { fields, result, epoch, revision } = options.input;
    applyLayerFields(doc, fields);
    if (!result) return;
    const common = { id: options.id, author: options.identity.memberId, epoch };
    const operation = { ...common, ...result, kind: 'result', basedOnRevision: revision } as const;
    doc.getArray(documentV2Roots.raster).push([structuredClone(operation)]);
  });

// Build the exact delta against the admitted document. Admission runs before
// the draft is saved, so an unsafe edit can't occupy the outbox.
export function buildRoomV3LayerDraft(
  options: PrepareOptions<Omit<V3LayerInput, 'fields'>>,
  apply: (doc: Y.Doc) => void,
): RoomV3LayerDraft {
  const { identity, input, assertCurrent, id } = options;
  assertCurrent();
  roomV3DraftKey(identity);
  const state = readRoomV3State(options.state, { ...identity, epoch: input.epoch, revision: input.revision });
  requireLayerWriter({ memberId: state.member.id, role: state.member.role, revision: state.revision }, input.revision);
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, decodeRoomBytes(state.update, limits.documentBytes));
    const vector = Y.encodeStateVector(doc);
    doc.transact(() => apply(doc));
    const update = Y.encodeStateAsUpdate(doc, vector);
    if (update.length > limits.updateBytes) throw new SharedRoomFailure('limit');
    const { origin, room, memberId } = identity;
    const { epoch, revision: expectedRevision } = input;
    const commit = { v: 1, type: 'commit', id, epoch, expectedRevision, update: encodeRoomBytes(update) } as const;
    const draft: RoomV3LayerDraft = { origin, room, memberId, version: 3, base: state.update, commit };
    requireAdmitted(draft, identity);
    assertCurrent();
    return draft;
  } finally {
    doc.destroy();
  }
}
