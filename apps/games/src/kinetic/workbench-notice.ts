import { updateFeedback } from './feedback-ui.ts';
import { serverTextCopy } from './server-text-copy.ts';
import { workbenchNoticeCopy } from './workbench-notice-copy.ts';

/** Shows a workbench notice in the page language. */
export function showNotice(key: 'connecting' | 'helpFailed' | 'viewOnly') {
  updateFeedback('notice', key === 'viewOnly' ? serverTextCopy().viewOnly : workbenchNoticeCopy()[key]);
}
