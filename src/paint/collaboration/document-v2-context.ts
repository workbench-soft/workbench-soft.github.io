import type * as Y from 'yjs';
import type { DocumentV2Guard } from './document-v2-types';

export type DocumentV2Conditions = { epoch: number; expectedRevision?: number; guards?: DocumentV2Guard[] };
const command = Symbol('shared-document-v2-command');

// Preconditions belong to the completed command, not to a later send attempt.
// The session persists this exact value alongside the first stable update ID.
export function setDocumentV2Conditions(transaction: Y.Transaction, conditions: DocumentV2Conditions) {
  if (
    !Number.isSafeInteger(conditions.epoch) ||
    conditions.epoch < 1 ||
    (conditions.expectedRevision !== undefined &&
      (!Number.isSafeInteger(conditions.expectedRevision) || conditions.expectedRevision < 1))
  )
    throw new TypeError('Invalid shared command preconditions.');
  transaction.meta.set(command, structuredClone(conditions));
}
export function getDocumentV2Conditions(transaction: Y.Transaction): DocumentV2Conditions | undefined {
  const conditions = transaction.meta.get(command) as DocumentV2Conditions | undefined;
  return conditions ? structuredClone(conditions) : undefined;
}
