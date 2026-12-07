import * as Y from 'yjs';
import { vi } from 'vitest';
import { v2Document, v2Id, v2Layer, v2Member } from './document-v2-fixture';
import { initializeDocumentV3Corrections, transactDocumentV3Correction } from './document-v3-correction-command';
import { encodeRoomBytes } from './room-bytes';
import { stageSharedCorrections } from './shared-correction-codec';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import { encodeCorrectionMask } from '../engine/color-correction-mask';
import type { CorrectionStack } from '../engine/color-correction-stack';
import type { RoomV3State } from './room-v3-state';
import { documentV2Roots } from './document-v2-types';
import { roomAssetIdentity } from './room-asset-identity';

export const room = '1'.repeat(32);
export const credential = { room, token: '2'.repeat(64) };
export const identity = { room, memberId: v2Member, epoch: 1, revision: 0 };
export const member = { id: v2Member, role: 'editor' as const, expiresAt: Date.now() + 3_600_000 };
export async function roomV3Fixture() {
  const doc = v2Document();
  initializeDocumentV3Corrections(doc);
  const size = { width: 4, height: 2 };
  const pixels = new Uint8Array(32).fill(128);
  const { digest } = await roomAssetIdentity(pixels, { ...size, kind: 'rgba' }, 2);
  doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!.set('asset', digest);
  const assets = new Map<string, Uint8Array>([[digest, pixels]]);
  const recipe = defaultAdvancedCorrection();
  recipe.values.exposure = 1;
  const local: CorrectionStack = {
    version: 3,
    records: [
      {
        id: '3'.repeat(32),
        enabled: true,
        recipe,
        mask: encodeCorrectionMask({ x: 0, y: 0, width: 2, height: 2 }, Uint8Array.of(0, 64, 128, 255)),
      },
    ],
  };
  const stack = await stageSharedCorrections(
    local,
    size,
    'layer',
    async ({ ref, bytes }) => {
      assets.set(ref.asset, bytes);
    },
    () => {},
  );
  const read = vi.fn(async (id: string) => {
    const bytes = assets.get(id);
    if (!bytes) throw new Error('Asset missing');
    return bytes;
  });
  function state(revision: number): RoomV3State {
    return {
      v: 1,
      type: 'state',
      room,
      name: 'Shared artwork',
      member,
      documentVersion: 3,
      epoch: 1,
      revision,
      durable: true,
      participants: [],
      update: encodeRoomBytes(Y.encodeStateAsUpdate(doc)),
    };
  }
  function edit(revision: number, value: typeof stack | null = stack) {
    const before = Y.encodeStateVector(doc);
    transactDocumentV3Correction(
      doc,
      { memberId: v2Member, role: 'editor', revision },
      {
        epoch: 1,
        expectedRevision: revision,
        target: { kind: 'layer', layerId: v2Layer },
        stack: value,
      },
      v2Id(20 + revision),
      'local',
    );
    return {
      v: 1 as const,
      type: 'update' as const,
      id: v2Id(30 + revision),
      epoch: 1,
      revision: revision + 1,
      durable: true as const,
      update: encodeRoomBytes(Y.encodeStateAsUpdate(doc, before)),
    };
  }
  return { doc, state, edit, stack, local, read, assets, pixels, digest };
}
