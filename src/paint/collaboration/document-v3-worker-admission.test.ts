import { describe, expect, it } from 'vitest';
import { encodeStateAsUpdate, type Doc } from 'yjs';
import { loadRetained, retainedPrefix } from '../../../apps/paint/worker/generation-storage';
import { validateV3 } from '../../../apps/paint/worker/schema-v3';
import { v2Document, v2Id, v2Layer, v2Member } from './document-v2-fixture';
import { initializeDocumentV3Corrections, transactDocumentV3Correction } from './document-v3-correction-command';
import { correction, maskAsset } from './shared-correction-document-fixture';

// The service decodes bytes with its own Yjs copy, so a document object made here can't stand in for one.
function workerDocument(doc: Doc) {
  const bytes = encodeStateAsUpdate(doc);
  const storage = { get: async () => new Map([[retainedPrefix(1) + 0, bytes]]) };
  return loadRetained(
    storage as unknown as Parameters<typeof loadRetained>[0],
    {
      epoch: 1,
      bytes: bytes.length,
      chunks: 1,
    } as Parameters<typeof loadRetained>[1],
  );
}

describe('Paint P25 version-three private asset admission', () => {
  it('rejects unregistered or mismatched correction assets and admits exact private references', async () => {
    const source = v2Document();
    initializeDocumentV3Corrections(source);
    transactDocumentV3Correction(
      source,
      { memberId: v2Member, role: 'owner', revision: 1 },
      { epoch: 1, expectedRevision: 1, target: { kind: 'layer', layerId: v2Layer }, stack: correction(true) },
      v2Id(10),
      'local',
    );
    const doc = await workerDocument(source);
    const asset = { width: 2, height: 2, bytes: 16, createdAt: 1, pinned: false, kind: 'rgba' as const };
    expect(() => validateV3(doc, {}, 1)).toThrow('missing-or-mismatched-asset');
    expect(() => validateV3(doc, { [maskAsset]: { ...asset, bytes: 4 } }, 1)).toThrow('missing-or-mismatched-asset');
    expect(() => validateV3(doc, { [maskAsset]: { ...asset, kind: 'mask' } }, 1)).toThrow(
      'missing-or-mismatched-asset',
    );
    expect(() => validateV3(doc, { [maskAsset]: asset }, 2)).toThrow('epoch-changed');
    const schema = validateV3(doc, { [maskAsset]: asset }, 1);
    expect(schema.assets).toEqual(new Set([maskAsset]));
    expect(schema.refs.get(maskAsset)).toEqual({ width: 2, height: 2, kind: 'rgba' });
    doc.destroy();
    source.destroy();
  });
});
