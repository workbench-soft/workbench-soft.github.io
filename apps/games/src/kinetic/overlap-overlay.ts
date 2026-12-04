import type { EditorState } from './state.ts';
import { PARTS, type Blueprint } from '../shared/machine.ts';
import { overlappingParts } from '../shared/machine-overlap-diagnostics.ts';

const cache = new WeakMap<Blueprint, { key: string; ids: string[] }>();

export function cachedOverlaps(design: Blueprint): string[] {
  const key = JSON.stringify([
    design.parts.map(({ id, kind, x, y, a }) => [id, kind, x, y, a]),
    design.links.map(({ from, to, type }) => [from, to, type]),
  ]);
  const previous = cache.get(design);
  if (previous?.key === key) return previous.ids;
  const ids = overlappingParts(design);
  cache.set(design, { key, ids });
  return ids;
}

export function paintOverlapWarnings(s: EditorState) {
  if (s.phase !== 'edit' || s.running) return;
  for (const id of cachedOverlaps(s.design)) {
    const part = s.current.get(id);
    if (!part) continue;
    const spec = PARTS[part.kind];
    s.g.save();
    s.g.translate(part.x, part.y);
    s.g.rotate(part.a);
    s.g.strokeStyle = '#ffb36b';
    s.g.lineWidth = 3 / s.scale;
    s.g.setLineDash([5 / s.scale, 3 / s.scale]);
    s.g.beginPath();
    if (spec.round) s.g.arc(0, 0, spec.w / 2 + 5, 0, Math.PI * 2);
    else s.g.rect(-spec.w / 2 - 5, -spec.h / 2 - 5, spec.w + 10, spec.h + 10);
    s.g.stroke();
    s.g.restore();
  }
}
