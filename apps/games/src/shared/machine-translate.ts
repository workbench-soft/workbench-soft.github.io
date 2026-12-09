import { PART_GROUPS_CAPABILITY } from './machine-part-group-types.ts';
import { isPart, LIMIT, WORLD, type Blueprint, type Part } from './machine.ts';
import { locked } from './machine-levels.ts';
import { samePose } from './machine-edit-base.ts';
import { copyPart, hasMechanicalSettings, partSignature } from './machine-part-settings.ts';
import { HISTORY_CAPABILITY } from './machine-history-command.ts';
import { FRAGMENT_CAPABILITY } from './machine-fragment-command.ts';
import { GROUP_ACTIONS_CAPABILITY } from './machine-group-command.ts';
import { ARRANGE_CAPABILITY } from './machine-arrange-command.ts';

export const TRANSLATE_PARTS = 'translate-parts';
export const EDIT_CAPABILITIES: readonly string[] = Object.freeze([
  TRANSLATE_PARTS,
  HISTORY_CAPABILITY,
  FRAGMENT_CAPABILITY,
  GROUP_ACTIONS_CAPABILITY,
  ARRANGE_CAPABILITY,
  PART_GROUPS_CAPABILITY,
]);
export type TranslateParts = { t: typeof TRANSLATE_PARTS; bases: Part[]; dx: number; dy: number };

export function isTranslateParts(value: unknown): value is TranslateParts {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const edit = value as Partial<TranslateParts>;
  if (
    edit.t !== TRANSLATE_PARTS ||
    !Array.isArray(edit.bases) ||
    edit.bases.length < 1 ||
    edit.bases.length > LIMIT ||
    typeof edit.dx !== 'number' ||
    typeof edit.dy !== 'number' ||
    !Number.isFinite(edit.dx) ||
    !Number.isFinite(edit.dy) ||
    Math.abs(edit.dx) > 2 * WORLD ||
    Math.abs(edit.dy) > 2 * WORLD
  )
    return false;
  const ids = new Set<string>();
  for (const base of edit.bases) {
    if (!isPart(base) || ids.has(base.id)) return false;
    ids.add(base.id);
  }
  return true;
}

// Validate every member before replacing any part; links and unselected parts stay intact.
export function applyTranslateParts(design: Blueprint, level: number, value: unknown): boolean {
  if (!isTranslateParts(value) || (value.dx === 0 && value.dy === 0)) return false;
  const current = new Map(design.parts.map((part) => [part.id, part]));
  const moved = new Map<string, Part>();
  let changed = false;
  for (const base of value.bases) {
    const part = current.get(base.id);
    if (!part || locked(part.id) || !samePose(part, base) || (level !== -1 && hasMechanicalSettings(part)))
      return false;
    const next = copyPart({ ...part, x: part.x + value.dx, y: part.y + value.dy });
    if (!isPart(next)) return false;
    changed ||= next.x !== part.x || next.y !== part.y;
    moved.set(part.id, next);
  }
  if (!changed) return false;
  design.parts = design.parts.map((part) => moved.get(part.id) ?? part);
  return true;
}

export function translatePartsSignature(edit: TranslateParts) {
  const bases = edit.bases.toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return [edit.dx, edit.dy, bases.map(partSignature)];
}
