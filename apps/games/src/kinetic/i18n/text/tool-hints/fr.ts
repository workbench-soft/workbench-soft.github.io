import type en from './en.ts';

export default {
  discarded: 'Angle d’aperçu inachevé abandonné. ',
  place: 'Placer {name} : clique ou touche le plateau, ou appuie sur Placer.',
  link: 'Sélectionne deux pièces à relier.',
  pan: 'Fais glisser pour déplacer la vue. Clic du milieu glissé pour tourner la vue 3D.',
  select:
    'Fais glisser pour déplacer ou sélectionner une zone. Maj+clic ajoute des pièces. Clic du milieu glissé pour tourner la vue 3D.',
  panTouch: 'Fais glisser pour déplacer la vue. Zoome avec deux doigts.',
  selectTouch: 'Fais glisser une pièce pour la déplacer. Zoome avec deux doigts.',
} satisfies typeof en;
