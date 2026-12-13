import { defineCopy } from './i18n/define.ts';
import { updateFeedback } from './feedback-ui.ts';
import { serverTextCopy } from './server-text-copy.ts';
import ru from './i18n/text/workbench-notice/ru.ts';
import de from './i18n/text/workbench-notice/de.ts';
import fr from './i18n/text/workbench-notice/fr.ts';
import es from './i18n/text/workbench-notice/es.ts';
import zh from './i18n/text/workbench-notice/zh.ts';
import ja from './i18n/text/workbench-notice/ja.ts';
import ko from './i18n/text/workbench-notice/ko.ts';
import nb from './i18n/text/workbench-notice/nb.ts';

const en = {
  connecting: 'Connecting to the room. Please try again when connected.',
  helpFailed: 'Help could not load. Check your connection and try Help again.',
  moveBeforeMode: 'Move cancelled before changing simulation mode.',
  moveResized: 'Move cancelled because the workbench resized.',
  offline: 'OFFLINE',
  fixLinks: 'FIX LINKS',
  phases: { edit: 'EDIT', running: 'RUNNING', paused: 'PAUSED', victory: 'VICTORY', timeout: 'TIMEOUT' },
  run: 'Run machine',
  resume: 'Resume',
  runAgain: 'Run again',
  checkingProfile: 'Checking profile availability…',
  profileUnavailable: 'Profile unavailable. Try again.',
  invalidShare: 'Enter a valid mission link or access code.',
};

export type WorkbenchNoticeText = typeof en;

/** Workbench status text: send and help notices, transport labels, profile and share prompts. */
export const workbenchNoticeCopy = defineCopy('workbench.notice', en, { ru, de, fr, es, zh, ja, ko, nb });

/** Shows a workbench notice in the page language. */
export function showNotice(key: 'connecting' | 'helpFailed' | 'viewOnly') {
  updateFeedback('notice', key === 'viewOnly' ? serverTextCopy().viewOnly : workbenchNoticeCopy()[key]);
}
