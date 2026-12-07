import type * as Y from 'yjs';
import { setDocumentV2Conditions } from './document-v2-context';
import { v2Uuid } from './document-v2-object';
import { readDocumentV2 } from './document-v2-read';
import { correctionTargetKey, documentV3CorrectionRoot, readDocumentV3 } from './document-v3-read';
import { prepareSharedCorrectionEdit } from './shared-correction-edit';

export type CorrectionAuthority = { memberId: string; role: 'owner' | 'editor' | 'viewer'; revision: number };

// The caller must negotiate v3 for a newly initialized room first.
// Never call this automatically on a restored v1 or v2 room.
export function initializeDocumentV3Corrections(doc: Y.Doc) {
  readDocumentV2(doc);
  doc.getMap(documentV3CorrectionRoot).set('schema', 1);
}

export function transactDocumentV3Correction(
  doc: Y.Doc,
  authority: CorrectionAuthority,
  request: unknown,
  id: string,
  origin: unknown,
) {
  if (!v2Uuid(authority.memberId) || !v2Uuid(id)) throw new TypeError('Invalid correction command identity.');
  const before = readDocumentV3(doc);
  const prepared = prepareSharedCorrectionEdit(before.raster, authority, before.correction, request);
  if (!prepared.changed) return prepared;
  if ([...before.entries.values()].some((entry) => entry.id === id))
    throw new TypeError('Correction command identity already exists.');
  const key = correctionTargetKey(prepared.target);
  const value = { id, author: authority.memberId, stack: structuredClone(prepared.stack) };
  doc.transact((transaction) => {
    setDocumentV2Conditions(transaction, prepared.conditions);
    doc.getMap(documentV3CorrectionRoot).set(key, value);
  }, origin);
  return prepared;
}
