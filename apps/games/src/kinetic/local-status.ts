import { updateFeedback } from './feedback-ui.ts';
import { localProjectCopy } from './local-project-copy.ts';

/** Shows a local project status and marks the session as local only. */
export function localStatus(status: string) {
  updateFeedback('status', status);
  updateFeedback('people', localProjectCopy().localOnly);
}
