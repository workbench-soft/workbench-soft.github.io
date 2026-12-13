import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/tutorial/en.ts';
import ru from './i18n/text/tutorial/ru.ts';
import de from './i18n/text/tutorial/de.ts';
import fr from './i18n/text/tutorial/fr.ts';
import es from './i18n/text/tutorial/es.ts';
import zh from './i18n/text/tutorial/zh.ts';
import ja from './i18n/text/tutorial/ja.ts';
import ko from './i18n/text/tutorial/ko.ts';
import nb from './i18n/text/tutorial/nb.ts';
import type { TutorialStep } from './tutorial-steps.ts';
import type { TutorialLanguage } from './tutorial-types.ts';

export type TutorialCopy = {
  headline: string;
  intro: string;
  language: string;
  controlsNote: string;
  start: string;
  starting: string;
  resume: string;
  restart: string;
  close: string;
  next: string;
  skip: string;
  stop: string;
  back: string;
  show: string;
  done: string;
  completed: string;
  skipped: string;
  saved: string;
  sessionOnly: string;
  pending: string;
  offline: string;
  wrongLevel: string;
  ready: string;
  startError: string;
  returnError: string;
  soundOn: string;
  soundOff: string;
  view2d: string;
  view3d: string;
  campaign: string;
  sandbox: string;
  together: string;
  preview: string;
  previewStop: string;
  allDone: string;
  eyebrow: string;
  keyboardTip: string;
  steps: Record<TutorialStep, { title: string; body: string; tip: string }>;
};

const resolve = defineCopy('tutorial', en, { ru, de, fr, es, zh, ja, ko, nb });

export function tutorialCopy(language: TutorialLanguage): TutorialCopy & { lang: TutorialLanguage } {
  return resolve(language);
}
