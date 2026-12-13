import type en from './en.ts';

export default {
  bestResult: 'Meilleur résultat d’entraînement',
  bestRun: 'Meilleur essai d’entraînement : {s} secondes. Moins de pièces d’abord ; le temps départage les égalités.',
  noParts: 'Aucune pièce placée par le joueur.',
  personal: 'Ces résultats restent personnels. La vérification de la salle vient du serveur.',
  saved: 'Point de sauvegarde enregistré sur cet appareil.',
  saveFailed: 'Impossible d’enregistrer le point de sauvegarde.',
  summary: 'Essais et plan enregistré',
  attempts: {
    one: '{n} essai enregistré',
    few: '{n} essais enregistrés',
    many: '{n} essais enregistrés',
    other: '{n} essais enregistrés',
  },
  hints: {
    one: '{n} indice utilisé',
    few: '{n} indices utilisés',
    many: '{n} indices utilisés',
    other: '{n} indices utilisés',
  },
  best: {
    one: 'Meilleur plan réussi : {n} pièce placée.',
    few: 'Meilleur plan réussi : {n} pièces placées.',
    many: 'Meilleur plan réussi : {n} pièces placées.',
    other: 'Meilleur plan réussi : {n} pièces placées.',
  },
  unavailable: 'Historique des essais indisponible sur cet appareil.',
  retry:
    'Recommencer garde ton plan. La sauvegarde auto locale conserve les modifications validées ; les sauvegardes nommées gardent un point de sauvegarde.',
  replay: 'Rejouer ce plan',
  save: 'Enregistrer un point de sauvegarde',
  open: 'Ouvrir les points de sauvegarde',
} satisfies typeof en;
