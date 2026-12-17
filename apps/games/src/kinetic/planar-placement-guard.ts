import type { Part } from '../shared/machine.ts';
import { constructionBlocker } from '../shared/machine-construction-blocker.ts';
import { planarBlocker } from '../shared/machine-planar-placement.ts';
import type { EditorState } from './state.ts';
import { partName } from './part-name.ts';
import { spatialCopy } from './spatial/spatial-copy.ts';
import { updateFeedback } from './feedback-ui.ts';

export function overlapNotice(blocker: Part, locale?: string) {
  return spatialCopy(locale).refusal({ reason: 'part', id: blocker.id }, () => partName(blocker.kind, locale));
}

export function constructionNotice(s: Pick<EditorState, 'design'>, moving: readonly Part[], locale?: string) {
  const blocker = constructionBlocker(s.design, moving);
  return blocker ? overlapNotice(blocker, locale) : '';
}

/** Do not publish a penetrating candidate into the current render poses. */
export function canPreviewPlanar(s: EditorState, moving: readonly Part[]) {
  const blocker = planarBlocker(moving, s.design.parts);
  if (!blocker) return true;
  updateFeedback('notice', overlapNotice(blocker));
  return false;
}
