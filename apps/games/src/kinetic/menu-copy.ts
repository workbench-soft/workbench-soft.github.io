import { defineCopy } from './i18n/define.ts';
import { menuCopyA } from './i18n/menu-a.ts';
import { menuCopyB } from './i18n/menu-b.ts';

const en = {
  home: 'Main menu',
  campaigns: 'Campaigns',
  workshop: 'Free workshop',
  lessons: 'Lessons',
  challenges: 'Challenges',
  campaignTip: '{count} campaigns · {missions} levels',
  lessonTip: 'Practice any mechanism at your own pace',
  challengeTip: 'Choose an independent puzzle',
  projects: 'My projects',
  settings: 'Settings',
  empty: 'No saved projects yet.',
  opening: 'Opening workshop…',
  failed: 'Could not open the workshop. Please try again.',
  progressUnavailable: 'Saved progress is unavailable. Reload before starting a campaign.',
  leaveFirst: 'Pause the machine and wait for saving before returning to the menu.',
};

export type MainMenuCopy = typeof en;
export const menuCopy = defineCopy('kinetic.main-menu', en, { ...menuCopyA, ...menuCopyB });
