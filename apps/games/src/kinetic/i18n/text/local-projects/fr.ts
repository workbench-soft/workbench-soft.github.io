import type en from './en.ts';

export default {
  draftName: 'Brouillon local',
  draftChanged: 'Le brouillon a changé. Actualise et réessaie.',
  limit: 'Limite de brouillons locaux atteinte. Exporte et supprime d’abord un ancien brouillon.',
  closeTabs:
    'Ferme les autres onglets Kinetic, puis rouvre les projets locaux pour terminer la mise à niveau du stockage.',
  damaged: 'Les données du projet sont endommagées ou d’une version non prise en charge.',
  changedOrFailed: 'Le projet a changé ou n’a pas pu être mis à jour. Actualise et réessaie.',
  noRecovery: 'Aucune modification tentée à récupérer.',
  currentUnavailable: 'Plan actuel indisponible.',
  projectChanged: 'Le projet a changé. Actualise et réessaie.',
  recovered: '{name} récupéré',
  loading: 'Chargement des projets locaux…',
  backupsUnavailable: 'Les sauvegardes de plans sont indisponibles. Les projets locaux restent disponibles.',
  storageUnavailable: 'Stockage des projets locaux indisponible.',
  finishSaving: 'Termine l’enregistrement ou récupère ta modification tentée avant de modifier à nouveau.',
  savingFailed: 'L’enregistrement local n’a pas abouti. Ta modification tentée est disponible dans Projets locaux.',
  displayFailed: 'Le plan enregistré n’a pas pu s’afficher. Rouvre le projet local pour le récupérer.',
  finishContinue: 'Termine l’enregistrement ou récupère ta modification tentée avant de continuer.',
  resetFirst: 'Réinitialise la simulation avant de changer le plan.',
  opening: 'Ouverture du projet local…',
  localOnly: 'Local uniquement',
  unavailable: 'Projet local indisponible',
  chooseAnother: 'Choisis ou récupère un autre projet local. Aucun atelier en ligne n’a été ouvert.',
  stayOnDevice:
    'Les modifications et résultats d’entraînement restent sur cet appareil. Exporte une sauvegarde pour garder une autre copie.',
  refreshFailed: 'Ce projet local n’a pas pu être actualisé. Exporte sa copie enregistrée avant de le rouvrir.',
  status: 'Projet local',
} satisfies typeof en;
