import { defineCopy, fill } from './i18n/define.ts';
import { europeMapCopy } from './i18n/campaign-map-europe.ts';
import { otherMapCopy } from './i18n/campaign-map-other.ts';
import type { ChapterStatus } from './campaign-map-model.ts';
import type { MissionDifficulty } from '../shared/machine-curated-types.ts';
import { DIFFICULTY_ORDER } from './campaign-map-model.ts';

export type MapCopy = {
  map: string;
  progress: string;
  stars: string;
  all: string;
  solved: string;
  minutes: string;
  skipped: string;
  status: Record<ChapterStatus, string>;
  levels: readonly [string, string, string, string, string];
  range: string;
  continue: string;
  continueTip: string;
  policy: string;
  skip: string;
  skipDone: string;
  chapter: string;
};

const en: MapCopy = {
  map: 'Campaign map',
  progress: 'Campaign progress',
  stars: '{stars} of {max} stars',
  all: 'All chapters',
  solved: '{done}/{total} solved',
  minutes: 'About {minutes} min',
  skipped: '{count} skipped',
  status: { complete: 'Complete', progress: 'In progress', recommended: 'Recommended next', open: 'Open' },
  levels: ['Foundation', 'Apprentice', 'Engineer', 'Inventor', 'Master'],
  range: '{from} to {to}',
  continue: 'Continue',
  continueTip: 'Last played: {title}',
  policy: 'Every chapter is open. Follow the recommended path, or skip a hard mission and come back later.',
  skip: 'Skip for now',
  skipDone: 'Mission skipped. It stays open on the map.',
  chapter: 'Chapter {number}, {title}. {status}. {done} of {total} solved, {stars} of {max} stars.',
};

export const mapCopy = defineCopy('campaign-map', en, { ...europeMapCopy, ...otherMapCopy });

export function difficultyName(copy: MapCopy, difficulty: MissionDifficulty) {
  return copy.levels[DIFFICULTY_ORDER.indexOf(difficulty)] ?? difficulty;
}

export function difficultyRange(copy: MapCopy, from: MissionDifficulty, to: MissionDifficulty) {
  const first = difficultyName(copy, from);
  return from === to ? first : fill(copy.range, { from: first, to: difficultyName(copy, to) });
}
