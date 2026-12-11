import type en from './en.ts';

export default {
  unavailable: 'La vérification des missions privées est temporairement indisponible.',
  retry: 'Revérifier la disponibilité',
  summary: 'Vérifier et enregistrer une révision de mission privée',
  intro:
    'Exporte ton brouillon de mission privée, résous son défi joueur, puis exporte ta tentative. Envoie les deux fichiers à ton profil actuel pour que le serveur les vérifie. La référence reste privée et n’est pas partagée avec les autres joueurs.',
  legend: 'Mission et construction terminée',
  draft: 'Fichier de brouillon de mission privée',
  attempt: 'Fichier de tentative exporté',
  submit: 'Vérifier et enregistrer dans mon profil',
  stop: 'Arrêter d’attendre',
  revisionId: 'ID de la révision privée vérifiée',
  note: 'Cela enregistre une révision privée et immuable. Elle n’est ni partagée automatiquement ni comptée pour la campagne.',
  checking: 'Vérification des deux fichiers de mission…',
  replaying: 'Le serveur rejoue ta tentative…',
  exists: 'Cette révision vérifiée existe déjà.',
  saved: 'Révision privée vérifiée enregistrée.',
  stopped: 'Attente arrêtée. Le serveur peut encore finir la vérification ; réessaie après le délai.',
} satisfies typeof en;
