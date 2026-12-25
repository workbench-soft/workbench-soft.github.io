import { vi } from 'vitest';
import * as Y from 'yjs';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { attachV3Recovery } from './room-v3-recovery-editor';
import { openV3MembershipStorage } from './room-v3-membership-storage';
import { encodeRoomBytes } from './room-bytes';
import { v2Id, v2Layer, v2Operations, v2Peer } from './document-v2-fixture';
import type { SharedEditorPort } from './editor-port';
import type { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import type { V3Membership } from './room-v3-membership-types';

export const localPatch = { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(9, 8, 7, 255) }] };
export const peerPatch = { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(3, 2, 1, 255) }] };
type Fixture = Awaited<ReturnType<typeof v3SessionServiceFixture>>;

export function peerRaster(f: Fixture) {
  f.peerEdit((revision) => {
    const vector = Y.encodeStateVector(f.doc);
    v2Operations(f.doc).push([
      { kind: 'patch', id: v2Id(601), author: v2Peer, epoch: 1, layerId: v2Layer, patch: peerPatch },
    ]);
    return {
      v: 1,
      type: 'update',
      id: v2Id(601),
      epoch: 1,
      revision: revision + 1,
      durable: true,
      update: encodeRoomBytes(Y.encodeStateAsUpdate(f.doc, vector)),
    };
  });
}
export async function openRejectedCopy(f: Pick<Fixture, 'options' | 'state'>) {
  const target = new EventTarget() as Document;
  const storage = await openV3MembershipStorage(f.options.journalName + ':memberships');
  const record: V3Membership = {
    ...f.options.credential,
    id: v2Id(602),
    origin: f.options.origin!,
    identity: { name: 'Painter', color: '#3260cc' },
    name: 'Shared artwork',
    member: f.state(2).member,
    epoch: 1,
    revision: 2,
    initialized: true,
    updatedAt: Date.now(),
  };
  const exportProject = vi.fn();
  const detach = vi.fn();
  const attachV3 = vi.fn<NonNullable<SharedEditorPort['attachV3']>>(async (_projection, _commands, guard) => {
    guard();
    return { replace: vi.fn(async () => {}), refresh: vi.fn(), detach };
  });
  registerPaintPort(target, 'collaboration-editor', { busy: () => false, exportProject, attachV3 });
  registerPaintPort(target, 'sharing-source', {});
  await storage.save(record);
  try {
    const recovery = await attachV3Recovery({
      ...f.options,
      target,
      record,
      storage,
      signal: new AbortController().signal,
      onLeave: () => {},
    });
    return { target, storage, record, recovery, exportProject, detach, attachV3 };
  } catch (error) {
    storage.close();
    throw error;
  }
}
