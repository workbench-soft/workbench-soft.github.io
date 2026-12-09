import { isV3Resize } from '../../../src/paint/collaboration/document-v3-resize';
import type { V3Schema } from './schema-v3';
import { fail } from './errors';

export function verifyV3Resize(previous: V3Schema, next: V3Schema, memberId: string) {
  if (!isV3Resize(previous, next, memberId)) fail(409, 'resize-content-invalid');
}
