import { isPart, type Blueprint, type Part } from './machine.ts';
import { newOverlap } from './machine-new-overlap.ts';
import { locked } from './machine-levels.ts';
import { samePose } from './machine-edit-base.ts';
import { copyPart, hasMechanicalSettings } from './machine-part-settings.ts';
import { isArrangeParts } from './machine-arrange-command.ts';
import { arrangedParts } from './machine-arrange-geometry.ts';

export function planArrangement(
  design: Blueprint,
  level: number,
  value: unknown,
): { design?: Blueprint; reason?: string; blocker?: Part } {
  if (!isArrangeParts(value)) return { reason: 'Select valid, distinct parts for this arrangement.' };
  const current = new Map(design.parts.map((part) => [part.id, part]));
  for (const base of value.bases) {
    const part = current.get(base.id);
    if (!part || locked(part.id) || !samePose(part, base) || (level !== -1 && hasMechanicalSettings(part)))
      return { reason: 'A selected part is locked, missing or changed. Review the selection and try again.' };
  }
  const next = arrangedParts(value.bases, value.operation);
  if (!next.every(isPart)) return { reason: 'The complete arrangement must fit within the workspace bounds.' };
  if (next.every((part, i) => samePose(part, value.bases[i])))
    return { reason: 'The selection already matches this arrangement.' };
  const moved = new Map(next.map((part) => [part.id, copyPart(part)]));
  const arranged = { ...design, parts: design.parts.map((part) => moved.get(part.id) ?? part) };
  const blocker = newOverlap(design, arranged);
  return blocker ? { blocker } : { design: arranged };
}

export function applyArrangement(design: Blueprint, level: number, value: unknown): boolean {
  const plan = planArrangement(design, level, value);
  if (!plan.design) return false;
  design.parts = plan.design.parts;
  return true;
}
