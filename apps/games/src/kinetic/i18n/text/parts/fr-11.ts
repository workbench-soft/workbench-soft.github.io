import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  shortSlackAnchor: [
    'Ancrage à corde lâche',
    'Ajoute 42 px de mou à la nouvelle corde, dans la limite de la longueur maximale. La charge bouge librement jusqu’à ce que la corde se tende.',
  ],
  longSlackAnchor: [
    'Ancrage à grand mou',
    'Ajoute 94 px de mou à la nouvelle corde, dans la limite de la longueur maximale. Prévois plus de place avant que la charge se balance.',
  ],
  launchSpring: [
    'Ressort de compression armé',
    'Le ressort démarre comprimé et repousse la charge reliée jusqu’à revenir vers sa longueur au repos.',
  ],
  retractSpring: [
    'Ressort de traction armé',
    'Le ressort démarre tendu et tire la charge reliée vers l’intérieur, vers sa longueur au repos.',
  ],
  marbleBasket: [
    'Panier à billes',
    'Un récipient ouvert avec un fond plein et deux parois latérales pour retenir les charges qui arrivent.',
  ],
  paddedBasket: [
    'Panier rembourré',
    'Un récipient ouvert avec un fond plein et deux parois latérales pour retenir les charges qui arrivent.',
  ],
  wideBasket: [
    'Bac large',
    'Un récipient ouvert avec un fond plein et deux parois latérales pour retenir les charges qui arrivent.',
  ],
  marbleSizer: [
    'Calibreur à billes',
    'Une fente de calibrage laisse passer les charges qui tiennent dans l’ouverture et retient les plus grosses sur les mâchoires en pente.',
  ],
  squareSizer: [
    'Calibreur à caisses',
    'Une fente de calibrage laisse passer les charges qui tiennent dans l’ouverture et retient les plus grosses sur les mâchoires en pente.',
  ],
  lightScale: [
    'Balance légère',
    'Une plateforme de pesée solide. HIGH tant que les charges posées atteignent le seuil de masse indiqué.',
  ],
  heavyScale: [
    'Balance lourde',
    'Une plateforme de pesée solide. HIGH tant que les charges posées atteignent le seuil de masse indiqué.',
  ],
  finishBell: ['Cloche d’arrivée', 'Un coup fait sonner la cloche et renvoie les charges légères dans le jeu.'],
  finishGong: ['Gong d’arrivée', 'Une cible plus large, au son plus grave et au rebond plus doux que la cloche.'],
  finishSensor: [
    'Faisceau d’arrivée',
    'Le faisceau indique HIGH après le passage d’une charge et s’efface à la réinitialisation.',
  ],
  finishCounter: [
    'Compteur d’arrivée · 2',
    'Compte les fronts montants et reste HIGH dès la deuxième impulsion, jusqu’à la réinitialisation.',
  ],
  finishFlag: [
    'Drapeau d’arrivée',
    'Reste en place jusqu’à ce qu’une entrée HIGH fasse tomber le drapeau. La réinitialisation le relève.',
  ],
  squeakPad: ['Tapis couineur', 'Un tapis d’arrivée souple et élastique qui couine quand une charge s’y pose.'],
} satisfies PartTexts;
