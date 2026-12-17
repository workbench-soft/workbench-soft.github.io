import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';
import { placementEditReason } from './placement-readiness.ts';
import { canAddPart } from '../shared/machine-inventory.ts';
import { repeatPlacement } from './placement-mode.ts';
import { tutorialLibrary } from './tutorial-library.ts';

const workshops = new WeakSet<EditorState>();
const enabled = new WeakSet<EditorState>();
export const rememberBlankWorkshop = (s: EditorState) => workshops.add(s);
export const isBlankWorkshop = (s: EditorState) => workshops.has(s);
export const enableStarterBuild = (s: EditorState) => enabled.add(s);

type StarterPart = { kind: 'ball' | 'ramp'; reason: string };

export function starterBuildNext(s: EditorState, status?: SaveStatus): StarterPart | undefined {
  if (
    !isBlankWorkshop(s) ||
    !enabled.has(s) ||
    s.level !== -1 ||
    s.phase !== 'edit' ||
    s.tool !== 'select' ||
    s.placement ||
    repeatPlacement(s) ||
    tutorialLibrary.peek()?.room === s.room ||
    s.design.links.length
  )
    return;
  const parts = s.design.parts;
  const kind = parts.length === 0 ? 'ball' : parts.length === 1 && parts[0].kind === 'ball' ? 'ramp' : undefined;
  if (!kind || !canAddPart(parts, s.level, kind)) return;
  return { kind, reason: placementEditReason(s, status) };
}
