import { englishTutorial } from './tutorial-copy-en.ts';
import { russianTutorial } from './tutorial-copy-ru.ts';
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
  steps: Record<TutorialStep, { title: string; body: string; tip: string }>;
};

export function tutorialCopy(language: TutorialLanguage): TutorialCopy {
  return language === 'ru' ? russianTutorial : englishTutorial;
}
