import { defineCopy } from './i18n/define.ts';
import { guidanceEurope } from './i18n/text/tutorial-guidance-europe.ts';
import { guidanceAsia } from './i18n/text/tutorial-guidance-asia.ts';
import type { TutorialLanguage } from './tutorial-types.ts';

const en = {
  pauseBeforeLeaving: 'Choose Pause simulation before returning or restarting.',
  runFirst: 'Choose Run machine first, then continue this task.',
  resetFirst: 'Choose Reset simulation to return to editing, then continue this task.',
  missingStarter: 'The starter switch or motor is missing. Restart to open a fresh practice workshop.',
  missingPlatform: 'Place a Platform first, then select it in Select a placed part.',
  choosePlatform: 'Choose Platform in the Parts library before placing it.',
  wireFirst: 'Connect Manual switch to Switched motor wheel first. Select each part and use Connect selected part.',
  storageError: 'The browser could not save a return route. Free storage or allow site storage, then try again.',
  savedAction: 'Action confirmed',
  lessonReady: 'Follow the task, then choose Next after confirmation.',
  illustration: 'Interactive illustration; practice uses real physics.',
};
export type GuidanceText = typeof en;

const resolve = defineCopy('tutorial.guidance', en, { ...guidanceEurope, ...guidanceAsia });

export const tutorialGuidanceCopy = (language: TutorialLanguage) => resolve(language);
