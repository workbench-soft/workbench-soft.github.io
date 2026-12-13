import type { Blueprint, Part } from './machine.ts';
import { applyEdit, type Command } from './machine-commands.ts';
import type { Level } from './machine-level-types.ts';
import { getLevel, locked } from './machine-levels.ts';
import { matchesEditBase } from './machine-edit-base.ts';
import { adjustAllowed, adjustableFor, adjustedPart } from './machine-terrain-adjust.ts';
import { hasPlacementRules, placementIssue, snapToSocket, type PlacementCode } from './machine-terrain-placement.ts';

const rejections = new WeakMap<Blueprint, PlacementCode>();

// The reason the last edit of this design broke a W17 rule, for the reject message.
export function placementRejection(design: Blueprint): PlacementCode | undefined {
  return rejections.get(design);
}

function samePose(a: Part | undefined, b: Part) {
  if (!a || a.x !== b.x || a.y !== b.y || a.a !== b.a || a.z !== b.z) return false;
  return JSON.stringify(a.q) === JSON.stringify(b.q);
}

function adjustEdit(design: Blueprint, level: Level, msg: Command): boolean {
  const next = msg.part!;
  const index = design.parts.findIndex((part) => part.id === next.id);
  if (index < 0 || !adjustableFor(level, next.id) || !matchesEditBase(design.parts[index], msg.base)) return false;
  if (!adjustAllowed(level, next)) {
    rejections.set(design, 'terrain-adjust-range');
    return false;
  }
  design.parts[index] = adjustedPart(design.parts[index], next);
  return true;
}

// Runs an edit, then seats moved parts in nearby sockets and undoes the whole
// edit when one of them stands in a wall, a closed zone or a wrong socket.
// Levels without W17 rules take the plain path with no extra work.
export function applyTerrainRules(design: Blueprint, levelIndex: number, msg: Command, apply: () => boolean): boolean {
  const level = getLevel(levelIndex);
  const rules = hasPlacementRules(level);
  if (!rules && !level?.adjustable?.length) return apply();
  rejections.delete(design);
  if (msg.t === 'edit' && msg.part && locked(msg.part.id)) return adjustEdit(design, level!, msg);
  const before = structuredClone({ parts: design.parts, links: design.links, groups: design.groups });
  const old = new Map(before.parts.map((part) => [part.id, part]));
  if (!apply()) return false;
  if (!rules) return true;
  const moved = design.parts.flatMap((part, index) =>
    !locked(part.id) && !samePose(old.get(part.id), part) ? [index] : [],
  );
  // A rigid spatial group must not snap members independently and deform its layout.
  if (design.space !== 'spatial' || msg.t !== 'translate-parts')
    for (const index of moved) design.parts[index] = snapToSocket(level!, design.parts[index], design.parts);
  for (const index of moved) {
    const issue = placementIssue(level!, design.parts[index], design.parts);
    if (!issue) continue;
    design.parts = before.parts;
    design.links = before.links;
    if (before.groups) design.groups = before.groups;
    else delete design.groups;
    rejections.set(design, issue);
    return false;
  }
  return true;
}

// Replays a refused edit on a copy to name the W17 rule it broke, if any.
export function editPlacementCode(design: Blueprint, levelIndex: number, msg: Command): PlacementCode | undefined {
  const copy = structuredClone(design);
  if (applyEdit(copy, levelIndex, msg)) return undefined;
  return placementRejection(copy);
}
