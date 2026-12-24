import { defineCopy } from './i18n/define.ts';
import { runOutcomeEast } from './i18n/text/run-outcome-east.ts';
import { runOutcomeWest } from './i18n/text/run-outcome-west.ts';

export const runOutcomeEn = {
  title: 'Time’s up',
  body: 'The run reached its time limit before every goal was complete.',
  progress: '{done} of {total} goals complete',
  fix: 'Fix the design',
  retry: 'Retry',
  hint: 'Show hint',
  retrying: 'Resetting, then running again…',
  retryFailed: 'The new run did not start. Run the machine again.',
  fixed: 'Back in edit mode. Change the design, then run again.',
  paused: 'Paused. Resume continues this run; Reset returns to editing.',
  viewer: 'Only editors can reset or retry.',
};
export type RunOutcomeCopy = typeof runOutcomeEn;

export const runOutcomeCopy = defineCopy('run-outcome', runOutcomeEn, { ...runOutcomeWest, ...runOutcomeEast });
