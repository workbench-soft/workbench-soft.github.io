import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { validateGenerationList } from './room-generations';
import { readRoomV3State, type RoomV3State } from './room-v3-state';
import { decodeRoomBytes } from './room-bytes';
import { readDocumentV3 } from './document-v3-read';
import { prepareDocumentV3Projection } from './document-v3-projection';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3RestoreInput } from './room-v3-session-types';

type Ports = Pick<V3SessionResources, 'api' | 'credential' | 'identity' | 'cache'>;
export async function listV3Generations(ports: Ports, current: RoomV3State, signal: AbortSignal) {
  signal.throwIfAborted();
  const versions = validateGenerationList(await ports.api.room(ports.credential, '/generations'), current);
  signal.throwIfAborted();
  if (versions.revision !== current.revision) throw new SharedRoomFailure('changed');
  return versions;
}

export async function loadV3RetainedGeneration(
  ports: Ports,
  current: RoomV3State,
  input: V3RestoreInput,
  signal: AbortSignal,
  assertCurrent: () => void,
) {
  assertCurrent();
  if (input.currentEpoch !== current.epoch || input.currentRevision !== current.revision)
    throw new SharedRoomFailure('changed');
  const versions = await listV3Generations(ports, current, signal);
  const info = versions.retained.find((item) => item.epoch === input.epoch && item.revision === input.revision);
  if (!info) throw new SharedRoomFailure('changed');
  const raw = await ports.api.room(ports.credential, '/generations/' + info.epoch);
  const state = readRoomV3State(raw, { ...ports.identity, epoch: info.epoch, revision: info.revision });
  if (state.revision !== info.revision || state.participants.length) throw new SharedRoomFailure('operation');
  if (state.member.role === 'viewer' || state.member.role !== current.member.role)
    throw new SharedRoomFailure('access');
  assertCurrent();
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, decodeRoomBytes(state.update, limits.documentBytes));
    const snapshot = readDocumentV3(doc);
    if (
      snapshot.raster.epoch !== info.epoch ||
      snapshot.raster.header.width !== info.width ||
      snapshot.raster.header.height !== info.height ||
      snapshot.raster.layers.filter((layer) => !layer.deleted).length !== info.layers
    )
      throw new SharedRoomFailure('operation');
    await ports.cache.ensure({ assets: snapshot.assets }, signal);
    const projection = await prepareDocumentV3Projection(snapshot, ports.cache.read, signal);
    assertCurrent();
    if (Date.now() >= info.expiresAt) throw new SharedRoomFailure('changed');
    return { state, projection };
  } finally {
    doc.destroy();
  }
}
