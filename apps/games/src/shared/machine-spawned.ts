import { PARTS, type Kind } from './machine.ts';
import { isShotId, isToastId, shotParent, toastParent } from './machine-shot-id.ts';

/** What a run-only body is, from the kind of the part that throws it: a shot or a slice of toast. */
export function spawnedKind(id: string, kindOf: (parent: string) => Kind | undefined): Kind | undefined {
  if (isToastId(id)) {
    const parent = kindOf(toastParent(id));
    return parent && PARTS[parent].appliance?.mode === 'toaster' ? 'toastSlice' : undefined;
  }
  const parent = isShotId(id) ? kindOf(shotParent(id)) : undefined;
  return parent && PARTS[parent].launcher?.shot;
}
