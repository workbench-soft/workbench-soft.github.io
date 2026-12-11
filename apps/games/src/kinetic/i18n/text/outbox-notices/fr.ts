import type en from './en.ts';

export default {
  offlineUnsupported:
    'La réouverture hors ligne n’est pas disponible dans ce navigateur. Exporte tes projets pour garder une sauvegarde.',
  offlinePreparing: 'Préparation des fichiers pour les projets hors ligne…',
  offlineNotReady: 'Les fichiers hors ligne ne sont pas prêts. Garde cette page ouverte ou réessaie en ligne.',
  offlinePending:
    'Une mise à jour hors ligne est en attente. Ferme les onglets Kinetic et rouvre en ligne pour la terminer.',
  offlineReady: 'Les projets locaux sont prêts à être rouverts et lancés hors ligne.',
  offlineIncomplete: 'Les fichiers hors ligne sont incomplets. Rouvre en ligne pour les préparer.',
  offlineFailed: 'Les fichiers hors ligne n’ont pas pu être enregistrés. L’export des projets locaux reste disponible.',
  rejected: 'Modification refusée. Ta modification d’origine a été conservée localement.',
  storageReload:
    'Le stockage local des modifications est indisponible. Recharge pour récupérer les modifications en attente avant de modifier à nouveau.',
  resetFirst: 'Réinitialise la simulation avant de changer le plan.',
  waitRun: 'Attends la fin de l’action de simulation enregistrée avant de modifier l’atelier.',
  otherTab: 'Un autre onglet a une modification en attente. Réessaie après la synchronisation.',
  storageError: 'Le stockage local des modifications est indisponible. Recharge avant de modifier.',
  protocol: 'Le protocole de modification de la salle est indisponible. Reconnecte-toi avant de modifier.',
  waiting: 'En attente du stockage local des commandes ou de la modification précédente. Réessaie.',
  notQueued: 'La modification n’a pas pu être mise en file. Vérifie-la et réessaie.',
} satisfies typeof en;
