import { PARTS, type Kind } from '../shared/machine.ts';

export const partDragType = 'application/x-kinetic-part';

export function beginPartDrag(transfer: DataTransfer | null, kind: Kind): boolean {
  if (!transfer) return false;
  transfer.effectAllowed = 'copy';
  transfer.setData(partDragType, kind);
  return true;
}

export function isPartDrag(transfer: DataTransfer | null): boolean {
  return !!transfer?.types.includes(partDragType);
}

export function droppedKind(transfer: DataTransfer | null): Kind | undefined {
  if (!isPartDrag(transfer)) return undefined;
  const value = transfer?.getData(partDragType);
  return value && Object.hasOwn(PARTS, value) ? (value as Kind) : undefined;
}
