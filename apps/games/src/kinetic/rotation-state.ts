import type { EditorState } from './state.ts';
import type { Part } from '../shared/machine.ts';

export type RotationDrag = {
  bases: Part[];
  context: string;
  centre: { x: number; y: number };
  radius: number;
  offset: number;
  last: number;
  total: number;
  angle: number;
  valid: boolean;
};
export const rotationDrags = new WeakMap<EditorState, RotationDrag>();
export function restoreRotationPreview(s: EditorState, drag: RotationDrag) {
  for (const base of drag.bases) {
    const pose = s.targets.get(base.id) ?? s.design.parts.find((part) => part.id === base.id);
    if (pose) s.current.set(base.id, { ...pose });
    else s.current.delete(base.id);
  }
}
