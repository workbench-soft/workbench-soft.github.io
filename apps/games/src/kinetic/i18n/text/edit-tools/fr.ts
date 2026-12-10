import type { EditToolsText } from './en.ts';

export default {
  rotateLeft: 'Pivoter de 15° à gauche',
  rotateRight: 'Pivoter de 15° à droite',
  gridSnap: 'Aimanter à la grille',
  off: 'Non',
  gearSnap: 'Aimanter engrenage / crémaillère',
  gearTitle: 'L’espacement des engrenages et crémaillères proches prime sur la grille.',
  gearHelp: 'Aligne les engrenages ou crémaillères proches ; relie-les à part.',
  selected: {
    one: '{n} pièce sélectionnée',
    few: '{n} pièces sélectionnées',
    many: '{n} pièces sélectionnées',
    other: '{n} pièces sélectionnées',
  },
  primaryNamed: 'Principale : {name}',
  primary: 'Principale',
  selectAll: 'Sélectionner les modifiables',
  clearSelection: 'Effacer la sélection',
  selectMultiple: 'Sélectionner plusieurs pièces',
  partsInSelection: 'Pièces de la sélection',
  groupHelp:
    'Déplace, copie, duplique ou supprime les pièces sélectionnées ensemble. Sélectionne une seule pièce pour la pivoter ou changer ses réglages et ses connexions. Les propriétés ci-dessous décrivent la pièce principale.',
} satisfies EditToolsText;
