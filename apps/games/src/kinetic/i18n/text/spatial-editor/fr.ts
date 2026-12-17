import type { SpatialEditorText } from '../../../spatial/spatial-copy.ts';

const fr: SpatialEditorText = {
  viewMenu: 'Vue spatiale',
  views: { perspective: 'Perspective', front: 'Face', top: 'Dessus', side: 'Côté' },
  viewHint:
    'En perspective, la caméra tourne librement. Dans une projection, glisser déplace la pièce dans ce plan seulement.',
  refusals: {
    part: 'Chevauche {name}. Déplacez-la ou choisissez un autre endroit.',
    wall: 'Entre dans un mur de la mission. Choisissez un autre endroit.',
    bounds: 'Hors de la zone de construction. Rapprochez-la du centre.',
  },
  fields: { x: 'X', y: 'Y', z: 'Z (profondeur)', yaw: 'Lacet', pitch: 'Tangage', roll: 'Roulis' },
  fieldErrors: { number: 'Saisissez un nombre.', range: 'Saisissez une valeur de {min} à {max}.' },
  heightHandle:
    'Faites glisser X, Y ou Z sur la pièce sélectionnée pour la déplacer sur un axe. Maj + molette règle la hauteur.',
  depthCut: 'Coupe en profondeur',
  describe: '{name} : hauteur {height}, profondeur {depth}, orientation : {direction}.',
  upright: 'verticale, vers le haut ou le bas',
  directions: ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'],
  keys: 'Les flèches déplacent selon X et Z. Page préc. et Page suiv. changent la hauteur. R, T et Y tournent autour de X, Y et Z ; Maj tourne dans l’autre sens, Alt retire le pas de 15°.',
};

export default fr;
