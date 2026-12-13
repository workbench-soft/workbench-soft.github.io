/** English text for `library-copy.ts`; every other language takes this shape. */
const en = {
  lessonParts: 'These are the parts used in your current practice.',
  showAll: {
    one: 'Show all {n} part',
    few: 'Show all {n} parts',
    many: 'Show all {n} parts',
    other: 'Show all {n} parts',
  },
  availableOnly: 'Available only',
  showUnavailable: 'Show unavailable parts',
  findOrFilter: 'Find or filter parts',
  category: 'Part category',
  allCategories: 'All categories',
  categories: {
    Payload: 'Payload',
    Structure: 'Structure',
    Power: 'Power',
  },
  collection: 'Part collection',
  lesson: 'Lesson parts',
  all: 'All parts',
  favorites: 'Favorites',
  recent: 'Recent',
  find: 'Find parts',
  placeholder: 'Name, material or purpose',
  searchHelp: 'Try “wood”, “cog” or “lift”. Size is shown in scene pixels.',
  expandAll: 'Expand all',
  collapseAll: 'Collapse all',
  connect: '＋ Connect parts',
};

export default en;
export type LibraryText = typeof en;
