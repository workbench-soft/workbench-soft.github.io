import type { LibraryText } from './en.ts';

/** French text for `library-copy.ts`. */
export default {
  lessonParts: 'Voici les pièces de votre exercice en cours.',
  showAll: {
    one: 'Afficher les {n} pièce',
    few: 'Afficher les {n} pièces',
    many: 'Afficher les {n} pièces',
    other: 'Afficher les {n} pièces',
  },
  availableOnly: 'Disponibles seulement',
  showUnavailable: 'Afficher les indisponibles',
  findOrFilter: 'Chercher ou filtrer',
  category: 'Catégorie de pièce',
  allCategories: 'Toutes les catégories',
  categories: {
    Payload: 'Charge',
    Structure: 'Structure',
    Power: 'Moteur',
  },
  collection: 'Collection de pièces',
  lesson: 'Pièces de la leçon',
  all: 'Toutes les pièces',
  favorites: 'Favoris',
  recent: 'Récentes',
  find: 'Chercher des pièces',
  placeholder: 'Nom, matériau ou usage',
  searchHelp: 'Cherchez en anglais, par ex. « wood », « cog » ou « lift ». Tailles en pixels de scène.',
  expandAll: 'Tout déplier',
  collapseAll: 'Tout replier',
  connect: '＋ Relier des pièces',
} satisfies LibraryText;
