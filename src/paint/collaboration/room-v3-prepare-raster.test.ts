import { expect, it } from 'vitest';
import * as Y from 'yjs';
import { serviceOrigin, limits } from '../../../apps/paint/src/protocol';
import { prepareRoomV3Raster } from './room-v3-prepare-raster';
import { roomV3Fixture, identity } from './room-v3-fixture';
import { v2Id, v2Layer } from './document-v2-fixture';
import { documentV2Roots } from './document-v2-types';
import { readDocumentV3 } from './document-v3-read';
import { decodeRoomBytes } from './room-bytes';
import { prepareDocumentV3Projection } from './document-v3-projection';

it('prepares a guarded raw pixel append without baking or changing editable corrections', async () => {
  const f = await roomV3Fixture();
  const doc = new Y.Doc();
  try {
    f.edit(1);
    const state = f.state(2);
    const patch = { pixelCount: 8, runs: [{ start: 2, rgba: Uint8Array.of(9, 8, 7, 0) }] };
    const options = {
      identity: { ...identity, origin: serviceOrigin },
      state,
      input: { epoch: 1, revision: 2, layerId: v2Layer, patch },
      id: v2Id(90),
      assertCurrent: () => {},
    };
    const prepared = prepareRoomV3Raster(options);
    expect(prepared.base).toBe(state.update);
    expect(prepared.commit).toMatchObject({ id: v2Id(90), epoch: 1, expectedRevision: 2 });
    expect(readDocumentV3(f.doc).raster.operations).toEqual([]);
    Y.applyUpdate(doc, decodeRoomBytes(prepared.base, limits.documentBytes));
    Y.applyUpdate(doc, decodeRoomBytes(prepared.commit.update, limits.updateBytes));
    const before = readDocumentV3(f.doc);
    const next = readDocumentV3(doc);
    expect(next.correction).toEqual(before.correction);
    expect(next.raster.operations[0]).toMatchObject({ id: v2Id(90), author: identity.memberId, patch });
    const result = await prepareDocumentV3Projection(next, f.read, new AbortController().signal);
    expect(result.document.layers[0]!.colorCorrection).toEqual(f.local);
    expect(Array.from(result.document.layers[0]!.pixels.slice(8, 12))).toEqual([9, 8, 7, 0]);
    expect(() => prepareRoomV3Raster({ ...options, input: { ...options.input, revision: 1 } })).toThrow();
    expect(() =>
      prepareRoomV3Raster({ ...options, state: { ...state, member: { ...state.member, role: 'viewer' } } }),
    ).toThrow('Raster writer denied.');
    const layer = f.doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!;
    layer.set('locked', true);
    expect(() => prepareRoomV3Raster({ ...options, state: f.state(2) })).toThrow('Raster target unavailable.');
    layer.set('locked', false);
    layer.set('visible', false);
    expect(() => prepareRoomV3Raster({ ...options, state: f.state(2) })).toThrow('Raster target unavailable.');
  } finally {
    doc.destroy();
    f.doc.destroy();
  }
});
