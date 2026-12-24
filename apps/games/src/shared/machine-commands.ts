import { applyPartGroupEdit, isPartGroupEditType, removeGroupMembers, type PartGroup } from './machine-part-groups.ts';
import { isPart, type Blueprint, type Link, type Part } from './machine.ts';
import { copyPart, hasMechanicalSettings } from './machine-part-settings.ts';
import { locked } from './machine-levels.ts';
import { canAddPart } from './machine-inventory.ts';
import { makeConnection } from './machine-wires.ts';
import { matchesEditBase } from './machine-edit-base.ts';
import { applyTranslateParts, TRANSLATE_PARTS } from './machine-translate.ts';
import { applyInsertFragment } from './machine-fragment-apply.ts';
import { INSERT_FRAGMENT } from './machine-fragment-command.ts';
import { applyGroupAction, isGroupActionType } from './machine-group-actions.ts';
import { ARRANGE_PARTS, type ArrangeOperation } from './machine-arrange-command.ts';
import { applyArrangement } from './machine-arrange-apply.ts';
import { applyTerrainRules } from './machine-terrain-edit.ts';

export type Command = {
  t: string;
  part?: Part;
  base?: Part;
  bases?: Part[];
  fragment?: Blueprint;
  ids?: string[];
  dx?: number;
  dy?: number;
  dz?: number;
  id?: string;
  from?: string;
  to?: string;
  targetPort?: Link['targetPort'];
  x?: number;
  y?: number;
  level?: number;
  runId?: string;
  switchRevision?: number;
  on?: boolean;
  operation?: ArrangeOperation;
  group?: PartGroup;
};

// Pure game rules apart from the supplied link-id factory; no Worker or WebSocket dependency.
export function applyEdit(
  design: Blueprint,
  level: number,
  msg: Command,
  makeId: () => string = () => crypto.randomUUID(),
): boolean {
  return applyTerrainRules(design, level, msg, () => applyRawEdit(design, level, msg, makeId));
}

function applyRawEdit(design: Blueprint, level: number, msg: Command, makeId: () => string): boolean {
  if (isPartGroupEditType(msg.t)) return applyPartGroupEdit(design, msg);
  if (msg.t === ARRANGE_PARTS) return applyArrangement(design, level, msg);
  if (isGroupActionType(msg.t)) return applyGroupAction(design, level, msg, makeId);
  if (msg.t === TRANSLATE_PARTS) return applyTranslateParts(design, level, msg);
  if (msg.t === INSERT_FRAGMENT) return applyInsertFragment(design, level, msg);
  const parts = design.parts;
  const links = design.links;
  let changed = false;
  if ((msg.t === 'put' || msg.t === 'edit') && isPart(msg.part) && !locked(msg.part.id)) {
    if (level !== -1 && hasMechanicalSettings(msg.part)) return false;
    if (msg.part.path && design.space !== 'spatial') return false;
    const index = parts.findIndex((p) => p.id === msg.part?.id);
    if (index >= 0 && msg.t === 'edit' && parts[index].kind === msg.part.kind) {
      if (!matchesEditBase(parts[index], msg.base)) return false;
      parts[index] = copyPart({ ...parts[index], ...msg.part });
      changed = true;
    } else if (index < 0 && msg.t === 'put' && canAddPart(parts, level, msg.part.kind)) {
      parts.push(copyPart(msg.part));
      changed = true;
    }
  } else if (msg.t === 'delete' && typeof msg.id === 'string' && !locked(msg.id)) {
    if (!parts.some((p) => p.id === msg.id)) return false;
    design.parts = parts.filter((p) => p.id !== msg.id);
    design.links = links.filter((l) => l.from !== msg.id && l.to !== msg.id);
    removeGroupMembers(design, new Set([msg.id]));
    changed = true;
  } else if (msg.t === 'unlink' && typeof msg.id === 'string') {
    design.links = links.filter((l) => l.id !== msg.id);
    changed = design.links.length !== links.length;
  } else if (msg.t === 'disconnect' && typeof msg.id === 'string') {
    design.links = links.filter((l) => l.from !== msg.id && l.to !== msg.id);
    changed = design.links.length !== links.length;
  } else if (msg.t === 'link') {
    const a = parts.find((p) => p.id === msg.from);
    const b = parts.find((p) => p.id === msg.to);
    const link = a && b ? makeConnection(a, b, links, level, makeId(), parts, msg.targetPort, design.space) : undefined;
    if (link) {
      links.push(link);
      changed = true;
    }
  }
  return changed;
}
