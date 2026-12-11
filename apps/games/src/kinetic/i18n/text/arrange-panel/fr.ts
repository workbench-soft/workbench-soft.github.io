import type en from './en.ts';

export default {
  summary: 'Disposer la sélection',
  selected: 'Sélection : {n}. Les connexions gardent leurs réglages et longueurs au repos d’origine.',
  align: 'Aligner les pièces',
  alignNote: 'Aligne au moins deux pièces sur les bords ou le centre de la sélection.',
  spaced: 'Centres régulièrement espacés',
  horizontal: 'Horizontalement',
  vertical: 'Verticalement',
  spacedNote: 'Sélectionne au moins trois pièces. Le premier et le dernier centre restent fixes.',
  rotationNote:
    'Une rotation déplace toute la sélection d’un bloc. Si une pièce sort de l’espace de travail, l’action entière est refusée.',
  cancelled: 'Sélection modifiée. La rotation non envoyée a été annulée.',
  rotateLeft: 'Faire pivoter la sélection de 15 degrés dans le sens antihoraire',
  rotateRight: 'Faire pivoter la sélection de 15 degrés dans le sens horaire',
  badAngle: 'Saisis un angle décimal fini sans séparateur de milliers.',
  limited: 'Angle limité à {deg}°. ',
  angle: 'Pivoter de (degrés)',
  rotate: 'Faire pivoter',
  rotateHelp:
    'Pivote autour du centre de la sélection. R : 15° dans le sens horaire ; Maj+R : 15° dans le sens antihoraire. Les angles décimaux sont limités à −360°…360°. Fais glisser la poignée ronde sur le canevas ; maintiens Maj pour des pas de 15°. Échap annule.',
} satisfies typeof en;
