import type * as Y from 'yjs';
import type { DocumentV2Guard } from './document-v2-types';

export const fields = new Set<DocumentV2Guard['field']>([
  'name',
  'visible',
  'locked',
  'opacity',
  'blend',
  'order',
  'deleted',
]);
export type DocumentV2Inverse = {
  id: string;
  entry: Y.Map<unknown>;
  key: DocumentV2Guard['field'];
  value: unknown;
  expected: object;
  restored: object;
  contribution?: object;
};
