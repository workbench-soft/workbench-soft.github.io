import type { Part } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { snapPoint } from './grid-snap.ts';
import { snapMechanical, type MechanicalSnap } from './mechanical-snap.ts';
import { selectionIds } from './selection-state.ts';

export function placementSnap(s: EditorState, part: Part): MechanicalSnap {
  const selected = s.drag ? selectionIds(s) : [];
  return s.mechanicalSnap
    ? snapMechanical(
        part,
        s.design.parts.filter((p) => !selected.includes(p.id)),
        s.gridStep,
        s.scale,
      )
    : snapPoint(part, s.gridStep);
}
