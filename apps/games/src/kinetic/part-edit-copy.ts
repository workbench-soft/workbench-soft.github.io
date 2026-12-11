import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/part-edit/ru.ts';
import de from './i18n/text/part-edit/de.ts';
import fr from './i18n/text/part-edit/fr.ts';
import es from './i18n/text/part-edit/es.ts';
import zh from './i18n/text/part-edit/zh.ts';
import ja from './i18n/text/part-edit/ja.ts';
import ko from './i18n/text/part-edit/ko.ts';
import nb from './i18n/text/part-edit/nb.ts';

const en = {
  viewOnly: 'View-only selection.',
  resetGroup: 'Reset the simulation to move this group.',
  reconnectGroup: 'Reconnect to an editable room to move this group.',
  moveCancelled: 'Move cancelled.',
  moveChanged: 'Move cancelled because the selection or workshop changed.',
  moveBounds: 'Move cancelled. Place the part inside the workshop bounds.',
  moveShared: 'Move cancelled because the shared part or simulation changed.',
  lostFocus: 'Move cancelled because the workshop lost focus.',
  twoFinger: 'Move cancelled for a two-finger view gesture.',
  zoomCancel: 'Gesture cancelled while zooming.',
  placementCancelled: 'Placement cancelled because the workshop or preview changed.',
  groupUnavailable: 'Group movement is unavailable. Reset the simulation or reconnect to edit.',
  spacing: 'Mechanical spacing aligned. Connect the parts to engage them.',
  settingChanged: 'Setting changed or editing is unavailable. Review the latest state.',
  reviewSettings: 'Review the current part settings before trying again.',
  settingSent: 'Setting change sent.',
  settingNotSent: 'Setting change not sent.',
  unchanged: 'Setting has not changed.',
  rangeWhole: 'Use a whole number from {min} to {max} {unit}.',
  rangeFinite: 'Use a finite value from {min} to {max} {unit}.',
  onOff: 'Choose ON or OFF.',
  finite: 'Enter a finite number using a decimal point or comma.',
  switchChanged: 'Run or switch state changed. Review the latest values.',
  switchSent: 'Switch command sent.',
  switchNotSent: 'Switch command not sent.',
};

export type PartEditText = typeof en;

/** Moving, dragging and setting parts: cancellations, limits and send results. */
export const partEditCopy = defineCopy('part.edit', en, { ru, de, fr, es, zh, ja, ko, nb });
