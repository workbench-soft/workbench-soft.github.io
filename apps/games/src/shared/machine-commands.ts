import { isPart, PARTS, type Blueprint, type Link, type Part } from './machine.ts';
import { locked } from './machine-levels.ts';
import { canAddPart, springBudget } from './machine-inventory.ts';

export type Command = {
  t: string;
  part?: Part;
  id?: string;
  from?: string;
  to?: string;
  x?: number;
  y?: number;
  level?: number;
};

// Pure game rules apart from the supplied link-id factory; no Worker or WebSocket dependency.
export function applyEdit(
  design: Blueprint,
  level: number,
  msg: Command,
  makeId: () => string = () => crypto.randomUUID(),
): boolean {
  const parts = design.parts;
  const links = design.links;
  let changed = false;
  if ((msg.t === 'put' || msg.t === 'edit') && isPart(msg.part) && !locked(msg.part.id)) {
    const index = parts.findIndex((p) => p.id === msg.part?.id);
    if (index >= 0 && msg.t === 'edit' && parts[index].kind === msg.part.kind) {
      parts[index] = { id: msg.part.id, kind: msg.part.kind, x: msg.part.x, y: msg.part.y, a: msg.part.a };
      changed = true;
    } else if (index < 0 && msg.t === 'put' && canAddPart(parts, level, msg.part.kind)) {
      parts.push({ id: msg.part.id, kind: msg.part.kind, x: msg.part.x, y: msg.part.y, a: msg.part.a });
      changed = true;
    }
  } else if (msg.t === 'delete' && typeof msg.id === 'string' && !locked(msg.id)) {
    design.parts = parts.filter((p) => p.id !== msg.id);
    design.links = links.filter((l) => l.from !== msg.id && l.to !== msg.id && l.id !== msg.id);
    changed = design.parts.length !== parts.length || design.links.length !== links.length;
  } else if (msg.t === 'link' && links.length < springBudget(level)) {
    const a = parts.find((p) => p.id === msg.from);
    const b = parts.find((p) => p.id === msg.to);
    if (
      a &&
      b &&
      a !== b &&
      (!PARTS[a.kind].fixed || !PARTS[b.kind].fixed) &&
      !links.some((l) => (l.from === a.id && l.to === b.id) || (l.from === b.id && l.to === a.id))
    ) {
      const link: Link = {
        id: makeId(),
        from: a.id,
        to: b.id,
        length: Math.max(12, Math.hypot(a.x - b.x, a.y - b.y)),
      };
      links.push(link);
      changed = true;
    }
  }
  return changed;
}
