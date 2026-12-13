import type { LibraryText } from './en.ts';

/** German text for `library-copy.ts`. */
export default {
  lessonParts: 'Das sind die Bauteile deiner aktuellen Übung.',
  showAll: {
    one: 'Alle {n} Bauteil zeigen',
    few: 'Alle {n} Bauteile zeigen',
    many: 'Alle {n} Bauteile zeigen',
    other: 'Alle {n} Bauteile zeigen',
  },
  availableOnly: 'Nur verfügbare',
  showUnavailable: 'Nicht verfügbare zeigen',
  findOrFilter: 'Bauteile suchen oder filtern',
  category: 'Bauteilkategorie',
  allCategories: 'Alle Kategorien',
  categories: {
    Payload: 'Last',
    Structure: 'Struktur',
    Power: 'Antrieb',
  },
  collection: 'Bauteilsammlung',
  lesson: 'Übungsbauteile',
  all: 'Alle Bauteile',
  favorites: 'Favoriten',
  recent: 'Zuletzt',
  find: 'Bauteile suchen',
  placeholder: 'Name, Material oder Zweck',
  searchHelp: 'Suche auf Englisch, etwa „wood“, „cog“ oder „lift“. Größen in Szenenpixeln.',
  expandAll: 'Alle aufklappen',
  collapseAll: 'Alle zuklappen',
  connect: '＋ Bauteile verbinden',
} satisfies LibraryText;
