import type { Part } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { snapPoint } from './grid-snap.ts';
import { snapMechanical, type MechanicalSnap } from './mechanical-snap.ts';

export function placementSnap(s: EditorState, part: Part): MechanicalSnap {
  return s.mechanicalSnap ? snapMechanical(part, s.design.parts, s.gridStep, s.scale) : snapPoint(part, s.gridStep);
}
