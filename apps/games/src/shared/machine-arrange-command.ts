import { isPart, LIMIT, type Part } from './machine.ts';
import { partSignature } from './machine-part-settings.ts';

export const ARRANGE_PARTS = 'arrange-parts';
export const ARRANGE_CAPABILITY = ARRANGE_PARTS;
export type ArrangeAxis = 'x' | 'y';
export type ArrangeAnchor = 'start' | 'center' | 'end';
export type ArrangeOperation =
  | { t: 'align'; axis: ArrangeAxis; anchor: ArrangeAnchor }
  | { t: 'distribute'; axis: ArrangeAxis }
  | { t: 'rotate'; angle: number };
export type ArrangeParts = { t: typeof ARRANGE_PARTS; bases: Part[]; operation: ArrangeOperation };

export function isArrangeOperation(value: unknown): value is ArrangeOperation {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const operation = value as ArrangeOperation;
  if (operation.t === 'rotate') return Number.isFinite(operation.angle) && Math.abs(operation.angle) <= Math.PI * 2;
  if (operation.axis !== 'x' && operation.axis !== 'y') return false;
  return (
    operation.t === 'distribute' || (operation.t === 'align' && ['start', 'center', 'end'].includes(operation.anchor))
  );
}

export function isArrangeParts(value: unknown): value is ArrangeParts {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const edit = value as ArrangeParts;
  if (edit.t !== ARRANGE_PARTS || !isArrangeOperation(edit.operation) || !Array.isArray(edit.bases)) return false;
  const minimum = edit.operation.t === 'rotate' ? 1 : edit.operation.t === 'align' ? 2 : 3;
  if (edit.bases.length < minimum || edit.bases.length > LIMIT) return false;
  const ids = new Set<string>();
  for (const part of edit.bases) {
    if (!isPart(part) || ids.has(part.id)) return false;
    ids.add(part.id);
  }
  return true;
}

export function arrangeSignature(edit: ArrangeParts) {
  const operation = edit.operation;
  const payload =
    operation.t === 'rotate'
      ? [operation.t, operation.angle]
      : [operation.t, operation.axis, operation.t === 'align' ? operation.anchor : null];
  return [payload, edit.bases.toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).map(partSignature)];
}
