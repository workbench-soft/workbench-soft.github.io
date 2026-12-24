import { defineCopy } from './i18n/define.ts';
import { forms, type CountForms } from './i18n/count-text.ts';
import { resultCopyA } from './i18n/text/mission-result-a.ts';
import { resultCopyB } from './i18n/text/mission-result-b.ts';
import { resultCopyC } from './i18n/text/mission-result-c.ts';

export type ResultCopy = {
  complete: string;
  headline: string;
  shared: string;
  stars: string;
  starSolved: string;
  starHints: string;
  starParts: CountForms;
  skipped: string;
  parts: string;
  time: string;
  best: string;
  replay: string;
  next: string;
  seriesDone: string;
  map: string;
  invite: string;
  failTitle: string;
  timeout: string;
  pending: string;
  retry: string;
};

const en: ResultCopy = {
  complete: 'Mission complete',
  headline: 'Beautifully engineered.',
  shared: 'One machine. One shared victory.',
  stars: '{count} of 3 stars',
  starSolved: 'Solved',
  starHints: 'Without the step by step hint',
  starParts: forms('At most {n} placed part', 'At most {n} placed parts'),
  skipped: 'Skipped for now',
  parts: 'Parts placed: {parts}',
  time: 'Run time: {seconds} s',
  best: 'New personal best',
  replay: 'Replay current design',
  next: 'Next mission',
  seriesDone: 'All missions in this series completed.',
  map: 'Back to the campaign map',
  invite: 'Invite a friend',
  failTitle: 'Not solved yet',
  timeout: 'Time ran out before every objective finished.',
  pending: 'Still pending: {goals}',
  retry: 'Your blueprint is kept. Reset, adjust a part and run again.',
};

export const resultCopy = defineCopy('mission-result', en, { ...resultCopyA, ...resultCopyB, ...resultCopyC });
