import type * as Y from 'yjs';
import { documentV3CorrectionRoot, readDocumentV3 } from './document-v3-read';
import { admitCorrectionTransition, type CorrectionAuthority } from './document-v3-correction-transition-core';

export function validateDocumentV3CorrectionTransition(
  previous: Y.Doc,
  candidate: Y.Doc,
  authority: CorrectionAuthority,
  expectedRevision: unknown,
) {
  return admitCorrectionTransition(
    readDocumentV3(previous),
    readDocumentV3(candidate),
    previous.getMap(documentV3CorrectionRoot),
    candidate.getMap(documentV3CorrectionRoot),
    authority,
    expectedRevision,
  );
}
