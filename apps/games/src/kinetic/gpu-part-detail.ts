import type { Kind } from '../shared/machine.ts';
import { merge } from './gpu-model-shapes.ts';
import { baseDetailGeometry } from './gpu-part-detail-base.ts';
import { referenceDetailGeometry } from './gpu-reference-detail.ts';

export function detailGeometry(kind: Kind) {
  const base = baseDetailGeometry(kind);
  const reference = referenceDetailGeometry(kind);
  if (!base) return reference;
  if (!reference) return base;
  return merge([base, reference]);
}
