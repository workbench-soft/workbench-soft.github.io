import type * as Y from 'yjs';
import { admitV3RasterAppend } from '../../../src/paint/collaboration/document-v3-raster-append';
import { documentV2Roots } from '../../../src/paint/collaboration/document-v2-types';
import type { V3Schema } from './schema-v3';
import type { MemberRecord } from './record';
import { requireUnchangedRasterStructure } from './correction-raster-identity';
import { orderedItems } from './operation-v2';
import { fail } from './errors';

export function requireV3RasterAppend(
  before: Y.Doc,
  candidate: Y.Doc,
  previous: V3Schema,
  next: V3Schema,
  member: MemberRecord,
  revision: number,
  body: Record<string, unknown>,
) {
  requireUnchangedRasterStructure(before, candidate, 'mixed-raster-edit');
  try {
    admitV3RasterAppend(
      previous.raster,
      next.raster,
      { memberId: member.id, role: member.role, revision },
      body.expectedRevision,
      body.id,
    );
  } catch (error) {
    if (error instanceof Error && ['Raster writer denied.', 'Raster target unavailable.'].includes(error.message))
      fail(403, 'raster-target-denied');
    fail(409, 'raster-conflict');
  }
  const prior = orderedItems(before.getArray(documentV2Roots.raster));
  const incoming = orderedItems(candidate.getArray(documentV2Roots.raster));
  if ([...prior].some(([id, op]) => incoming.get(id)?.identity !== op.identity))
    fail(409, 'raster-history-replaced');
}
