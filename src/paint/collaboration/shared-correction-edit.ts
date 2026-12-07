import { correctionFields } from '../engine/color-correction-schema';
import { validateLayerId } from './layer-metadata';
import { admitSharedCorrectionDocument, type SharedCorrectionBase } from './shared-correction-document';
import { validateSharedCorrectionStack } from './shared-correction-stack';

type Target = { kind: 'composition' } | { kind: 'layer'; layerId: string };
type Authority = { role: 'owner' | 'editor' | 'viewer'; revision: number };

function readTarget(value: unknown): Target {
  if (correctionFields(value, ['kind']) && value.kind === 'composition') return { kind: 'composition' };
  if (correctionFields(value, ['kind', 'layerId']) && value.kind === 'layer')
    return { kind: 'layer', layerId: validateLayerId(value.layerId as string) };
  throw new TypeError('Invalid shared correction target.');
}

// This is the pure command admission step. The transaction owner supplies
// canonical room state and freshly authenticated authority, never client claims.
export function prepareSharedCorrectionEdit(
  base: SharedCorrectionBase,
  authority: Authority,
  before: unknown,
  request: unknown,
) {
  if (authority.role !== 'owner' && authority.role !== 'editor') throw new Error('Correction access denied.');
  if (
    !correctionFields(request, ['epoch', 'expectedRevision', 'target', 'stack']) ||
    !Number.isSafeInteger(base.epoch) ||
    base.epoch < 1 ||
    !Number.isSafeInteger(authority.revision) ||
    authority.revision < 1 ||
    request.epoch !== base.epoch ||
    request.expectedRevision !== authority.revision
  )
    throw new Error('Correction revision conflict.');
  const target = readTarget(request.target);
  if (target.kind === 'layer') {
    const layer = base.layers.find((item) => item.id === target.layerId);
    if (!layer || layer.deleted || !layer.visible || layer.locked)
      throw new Error('Correction layer is unavailable.');
  }
  const current = admitSharedCorrectionDocument(base, before);
  const stack =
    request.stack === null ? null : validateSharedCorrectionStack(request.stack, base.header, target.kind);
  const previous =
    target.kind === 'composition'
      ? current.document.composition
      : (current.document.layers.find((entry) => entry.layerId === target.layerId)?.stack ?? null);
  const conditions = { epoch: base.epoch, expectedRevision: authority.revision };
  if (JSON.stringify(previous) === JSON.stringify(stack))
    return { ...current, target, previous, stack, conditions, changed: false };

  const next = current.document;
  if (target.kind === 'composition') next.composition = stack;
  else {
    next.layers = next.layers.filter((entry) => entry.layerId !== target.layerId);
    if (stack) next.layers.push({ layerId: target.layerId, stack });
  }
  const admitted = admitSharedCorrectionDocument(base, next);
  return { ...admitted, target, previous, stack, conditions, changed: true };
}
