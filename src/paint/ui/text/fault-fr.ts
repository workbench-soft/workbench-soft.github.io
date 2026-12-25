import type { FaultCopy } from './fault-en';

export const fr: FaultCopy = {
  connection: 'Le service est injoignable. Exportez une copie du projet pour garder votre travail.',
  storage: 'Le stockage local des projets partagés est indisponible. Exportez une copie avant de quitter.',
  access: 'Votre droit de modification a changé. Exportez une copie pour garder les modifications non confirmées.',
  conflict:
    'Le document partagé a changé d’une façon que l’éditeur ne peut pas appliquer. L’édition est en pause. Exportez une copie.',
  projection:
    'Les modifications partagées n’ont pas pu s’afficher. L’édition est en pause. Exportez une copie avant de quitter.',
  commit: 'Une modification n’a pas pu être partagée. L’édition est en pause. Exportez une copie avant de quitter.',
  rejectedDraft:
    'Le serveur a refusé une modification après une autre édition. Votre brouillon est enregistré sur l’appareil. Quittez, puis ouvrez sa copie dans les projets partagés enregistrés pour l’exporter ou la supprimer. Voici l’image actuelle du serveur.',
  rejectedCopy:
    'Cette copie en lecture seule contient la modification refusée. Exportez-la avant de la supprimer. L’image du serveur ne change pas.',
  paused: 'L’édition partagée est en pause. Exportez votre travail ou rejoignez à nouveau le projet.',
  wait: 'Attendez la fin de l’enregistrement des modifications partagées.',
  viewOnly: 'Projet partagé en lecture seule.',
  unlockDelete: 'Déverrouillez le calque avant de le supprimer.',
  unlockChange: 'Déverrouillez le calque avant de le modifier.',
  finishFirst: 'Terminez la modification en cours avant de changer les calques partagés.',
  tooMany: 'Ce projet partagé garde trop de calques supprimés. Créez un point de sauvegarde, puis réessayez.',
  rejectedFirst: 'Exportez ou supprimez d’abord la modification refusée dans les projets partagés enregistrés.',
  toolOff: 'Cet outil est indisponible dans cette salle ou avec cette connexion.',
  notYet: 'Cette action n’est pas encore disponible dans ce projet partagé.',
  readOnly: 'Cette copie du projet partagé est en lecture seule.',
  lastLayer: 'Impossible de supprimer le dernier calque partagé.',
  broken: 'La modification partagée n’a pas été appliquée. Réessayez.',
  saveFirst: 'Enregistrez votre projet local avant de rejoindre. Sa copie de secours n’a pas pu être enregistrée.',
  exportFailed: 'Impossible d’exporter le projet partagé.',
};
