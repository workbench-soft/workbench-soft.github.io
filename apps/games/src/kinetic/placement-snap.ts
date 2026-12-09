import type { Part } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { snapPoint } from './grid-snap.ts';
import { snapMechanical, type MechanicalSnap } from './mechanical-snap.ts';
import { snapEndpoint } from './endpoint-snap.ts';
import { selectionIds } from './selection-state.ts';

export function placementSnap(s: EditorState, part: Part): MechanicalSnap {
  const selected = s.drag ? selectionIds(s) : [];
  const others = s.design.parts.filter((p) => !selected.includes(p.id));
  const base: MechanicalSnap = s.mechanicalSnap
    ? snapMechanical(part, others, s.gridStep, s.scale)
    : snapPoint(part, s.gridStep);
  // Free placement stays free; any enabled snap also joins nearby part ends exactly.
  if (!s.gridStep && !s.mechanicalSnap) return base;
  const end = snapEndpoint(part, others, s.scale);
  if (!end) return base;
  const moved = Math.hypot(base.x - part.x, base.y - part.y);
  if (base.target && moved <= end.distance) return base;
  return { x: end.x, y: end.y, target: end.target, type: 'endpoint', point: end.point };
}
