import { locked } from '../shared/machine-levels.ts';
import { samePose } from '../shared/machine-edit-base.ts';
import type { EditorState } from './state.ts';
import { canEditScene } from './scene-edit-guard.ts';
import { selectionCount } from './selection-state.ts';
import { parsePose, poseSnapshot, type PoseValues, type PoseChanges } from './precise-model.ts';
import { preciseCopy } from './precise-copy.ts';
import type { SaveStatus } from './save-status.ts';
import { constructionNotice } from './planar-placement-guard.ts';

type State = Pick<
  EditorState,
  'design' | 'selected' | 'selectedIds' | 'connected' | 'running' | 'phase' | 'member' | 'send' | 'localSend'
>;

export function preciseSaveReason(s: Pick<State, 'localSend' | 'member'>, status?: SaveStatus, locale?: string) {
  if (s.localSend) {
    if (status === 'local-saved' || status === 'local-conflict-saved') return '';
  } else {
    if (status === 'saved' || status === 'conflict' || status === 'rejected') return '';
    if (!s.member && (!status || status === 'legacy')) return '';
  }
  const copy = preciseCopy(locale);
  return !status || ['loading', 'saving', 'waiting', 'local-saving'].includes(status) ? copy.saving : copy.storage;
}

export function applyPrecisePose(
  s: State,
  key: string,
  values: PoseValues,
  changes: PoseChanges,
  locale?: string,
  status?: SaveStatus,
) {
  const copy = preciseCopy(locale);
  const part = s.design.parts.find((p) => p.id === s.selected);
  if (!part || selectionCount(s) > 1 || locked(part.id) || !canEditScene(s)) return copy.blocked;
  if (poseSnapshot(part).key !== key) return copy.stale;
  const saveReason = preciseSaveReason(s, status, locale);
  if (saveReason) return saveReason;
  const next = parsePose(part, values, changes);
  if (!next) return copy.invalid;
  if (samePose(part, next)) return copy.unchanged;
  const blocked = constructionNotice(s, [next], locale);
  if (blocked) return blocked;
  return s.send({ t: 'edit', base: part, part: next }) ? copy.sent : copy.notSent;
}
