import { forms } from '../../count-text.ts';

export default {
  summary: 'Your verified private missions',
  intro: 'Find previously verified revisions by name. They stay private until you generate a player link.',
  refresh: 'Refresh private mission library',
  load: 'Load saved revisions',
  select: 'Select a saved revision',
  selected: 'Selected private revision',
  budget: 'Player part budget: {n}',
  download: 'Download player challenge',
  loading: 'Loading saved revisions…',
  opening: 'Loading selected mission…',
  loaded: forms('{n} verified revision loaded.', '{n} verified revisions loaded.'),
  none: 'No verified private missions yet.',
  downloaded: 'Player challenge downloaded without the private reference.',
};
