import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { v2Document, v2Id, v2Layer, v2Member, v2Peer, v2PeerDocument } from './document-v2-fixture';
import { documentV2Roots } from './document-v2-types';
import { getDocumentV2Conditions } from './document-v2-context';
import { readDocumentV2 } from './document-v2-read';
import { initializeDocumentV3Corrections, transactDocumentV3Correction } from './document-v3-correction-command';
import { documentV3CorrectionRoot, readDocumentV3 } from './document-v3-read';
import { validateDocumentV3CorrectionTransition } from './document-v3-correction-transition';
import { correction } from './shared-correction-document-fixture';

const authority = { memberId: v2Member, role: 'editor' as const, revision: 7 };
function request(stack = correction()) {
  return { epoch: 1, expectedRevision: 7, target: { kind: 'layer', layerId: v2Layer }, stack };
}
function fresh() {
  const doc = v2Document();
  initializeDocumentV3Corrections(doc);
  return doc;
}

describe('Paint P25 version-three correction Yjs transactions', () => {
  it('keeps legacy v2 rooms strict and restores new correction roots on a fresh peer', () => {
    const doc = v2Document();
    expect(() => readDocumentV3(doc)).toThrow('Missing');
    initializeDocumentV3Corrections(doc);
    expect(() => readDocumentV2(doc)).toThrow('unsupported');
    const conditions: unknown[] = [];
    doc.on('afterTransaction', (transaction: Y.Transaction) => {
      const value = getDocumentV2Conditions(transaction);
      if (value) conditions.push(value);
    });
    const peer = v2PeerDocument(doc);
    transactDocumentV3Correction(doc, authority, request(), v2Id(10), 'local');
    Y.applyUpdate(peer, Y.encodeStateAsUpdate(doc));
    expect(conditions).toEqual([{ epoch: 1, expectedRevision: 7 }]);
    expect(readDocumentV3(peer).correction).toEqual(readDocumentV3(doc).correction);
    expect(readDocumentV3(peer).entries.get('layer:' + v2Layer)?.author).toBe(v2Member);
    doc.destroy();
    peer.destroy();
  });

  it('admits a real update from the correct writer with the exact revision and preserves a clear marker', () => {
    const before = fresh();
    const after = v2PeerDocument(before);
    transactDocumentV3Correction(after, authority, request(), v2Id(10), 'local');
    expect(validateDocumentV3CorrectionTransition(before, after, authority, 7)?.changed).toBe(true);
    expect(() => validateDocumentV3CorrectionTransition(before, after, authority, 6)).toThrow('revision conflict');
    expect(() => validateDocumentV3CorrectionTransition(before, after, { ...authority, memberId: v2Peer }, 7)).toThrow(
      'author mismatch',
    );
    const cleared = v2PeerDocument(after);
    transactDocumentV3Correction(cleared, authority, { ...request(), stack: null }, v2Id(11), 'local');
    expect(validateDocumentV3CorrectionTransition(after, cleared, authority, 7)?.entry.stack).toBeNull();
    expect(readDocumentV3(cleared).correction.layers).toEqual([]);
    before.destroy();
    after.destroy();
    cleared.destroy();
  });

  it('rejects viewer commands and mixed edits to the underlying raster document', () => {
    const before = fresh();
    const candidate = v2PeerDocument(before);
    expect(() =>
      transactDocumentV3Correction(candidate, { ...authority, role: 'viewer' }, request(), v2Id(10), 'local'),
    ).toThrow('access denied');
    transactDocumentV3Correction(candidate, authority, request(), v2Id(10), 'local');
    candidate.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!.set('locked', true);
    expect(() => validateDocumentV3CorrectionTransition(before, candidate, authority, 7)).toThrow('cannot mix');
    before.destroy();
    candidate.destroy();
  });

  it('refuses raw deletion, same-value rewrites and multiple changed correction targets', () => {
    const before = fresh();
    transactDocumentV3Correction(before, authority, request(), v2Id(10), 'local');
    const key = 'layer:' + v2Layer;
    for (const change of [
      (root: Y.Map<unknown>) => root.delete(key),
      (root: Y.Map<unknown>) => root.set(key, { id: v2Id(11), author: v2Member, stack: correction() }),
      (root: Y.Map<unknown>) => {
        root.set(key, { id: v2Id(11), author: v2Member, stack: null });
        root.set('composition', { id: v2Id(12), author: v2Member, stack: correction() });
      },
    ]) {
      const candidate = v2PeerDocument(before);
      change(candidate.getMap(documentV3CorrectionRoot));
      expect(() => validateDocumentV3CorrectionTransition(before, candidate, authority, 7)).toThrow();
      candidate.destroy();
    }
    before.destroy();
  });
});
