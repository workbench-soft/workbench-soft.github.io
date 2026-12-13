import type { Kind } from '../shared/machine.ts';
import { defaultOrientation, ROTATION_STEP } from '../shared/machine-mechanism-actions.ts';
import type { EditorState } from './state.ts';
import { placementTextCopy } from './placement-text-copy.ts';

type PlacementState = Pick<EditorState, 'placement'>;
type Draft = { kind: Kind | null; generation: number; angle: number; text: string; error: string };
const drafts = new WeakMap<PlacementState, Draft>();
export const angleText = (angle: number) => String(Math.round((angle * 180000) / Math.PI) / 1000);

function initial(kind: Kind | null, generation: number): Draft {
  const angle = kind ? defaultOrientation(kind) : 0;
  return { kind, generation, angle, text: angleText(angle), error: '' };
}

export function placementDraft(s: PlacementState): Readonly<Draft> {
  let draft = drafts.get(s);
  if (!draft || draft.kind !== s.placement) {
    draft = initial(s.placement, (draft?.generation ?? 0) + 1);
    drafts.set(s, draft);
  }
  return draft;
}

export function armPlacement(s: PlacementState, kind: Kind | null) {
  const previous = placementDraft(s);
  s.placement = kind;
  drafts.set(
    s,
    kind && kind === previous.kind
      ? { ...previous, generation: previous.generation + 1 }
      : initial(kind, previous.generation + 1),
  );
  return !!previous.error && kind !== previous.kind;
}

export function parsePlacementAngle(text: string): number | undefined {
  const value = text.trim();
  if (!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(value)) return;
  const degrees = Number(value.replace(',', '.'));
  if (!Number.isFinite(degrees)) return;
  const wrapped = ((((degrees + 180) % 360) + 360) % 360) - 180;
  return (wrapped * Math.PI) / 180 || 0;
}

export function changePlacementAngle(s: PlacementState, generation: number, text: string): boolean {
  const draft = placementDraft(s);
  if (!draft.kind || draft.generation !== generation || draft.text === text) return false;
  const angle = parsePlacementAngle(text);
  drafts.set(s, {
    ...draft,
    text,
    angle: angle ?? draft.angle,
    generation: draft.generation + 1,
    error: angle === undefined ? placementTextCopy().angleError : '',
  });
  return true;
}

export function stepPlacementAngle(s: PlacementState, direction: -1 | 1): boolean {
  const draft = placementDraft(s);
  if (!draft.kind) return false;
  const angle = draft.angle + direction * ROTATION_STEP;
  const wrapped = Math.atan2(Math.sin(angle), Math.cos(angle));
  drafts.set(s, {
    ...draft,
    generation: draft.generation + 1,
    angle: wrapped,
    text: angleText(wrapped),
    error: '',
  });
  return true;
}
