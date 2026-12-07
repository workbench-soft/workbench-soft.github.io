import type * as Y from 'yjs';
import { correctionKeyTarget, documentV3CorrectionRoot, readDocumentV3 } from './document-v3-read';
import { prepareSharedCorrectionEdit } from './shared-correction-edit';
import { v2Uuid } from './document-v2-object';
import { sameDocumentV2Operation } from './document-v2-transition';
import type { CorrectionAuthority } from './document-v3-correction-command';

function identity(root: Y.Map<unknown>, key: string) {
  const item = root._map.get(key);
  return item && !item.deleted ? item.id.client + ':' + item.id.clock : null;
}

// Called alongside ordinary raster/layer transition checks. Compare item
// identities, not just values, so equal-value peer rewrites cannot bypass
// authorization or replace a guarded history basis.
export function validateDocumentV3CorrectionTransition(
  previous: Y.Doc,
  candidate: Y.Doc,
  authority: CorrectionAuthority,
  expectedRevision: unknown,
) {
  const before = readDocumentV3(previous);
  const after = readDocumentV3(candidate);
  if (before.raster.epoch !== after.raster.epoch) throw new Error('Correction generation conflict.');
  const oldRoot = previous.getMap(documentV3CorrectionRoot);
  const newRoot = candidate.getMap(documentV3CorrectionRoot);
  if (identity(oldRoot, 'schema') !== identity(newRoot, 'schema'))
    throw new TypeError('Correction schema identity changed.');
  const keys = new Set([...before.entries.keys(), ...after.entries.keys()]);
  const changed = [...keys].filter((key) => identity(oldRoot, key) !== identity(newRoot, key));
  if (!changed.length) return null;
  if (changed.length !== 1) throw new Error('Correction commands must change exactly one target.');
  if (
    JSON.stringify(before.raster.header) !== JSON.stringify(after.raster.header) ||
    JSON.stringify(before.raster.layers) !== JSON.stringify(after.raster.layers) ||
    before.raster.operations.length !== after.raster.operations.length ||
    before.raster.operations.some(
      (operation, index) => !sameDocumentV2Operation(operation, after.raster.operations[index]!),
    )
  )
    throw new Error('Correction commands cannot mix raster or layer edits.');
  const key = changed[0]!;
  const entry = after.entries.get(key);
  if (!entry) throw new Error('Correction history marker cannot be deleted.');
  if (!v2Uuid(authority.memberId) || entry.author !== authority.memberId)
    throw new Error('Correction author mismatch.');
  if ([...before.entries.values()].some((prior) => prior.id === entry.id))
    throw new Error('Correction command identity already exists.');
  const prepared = prepareSharedCorrectionEdit(before.raster, authority, before.correction, {
    epoch: before.raster.epoch,
    expectedRevision,
    target: correctionKeyTarget(key),
    stack: entry.stack,
  });
  if (!prepared.changed) throw new Error('Correction command is a no-op.');
  if (JSON.stringify(prepared.document) !== JSON.stringify(after.correction))
    throw new Error('Correction candidate differs from the admitted edit.');
  return { ...prepared, entry, key };
}
