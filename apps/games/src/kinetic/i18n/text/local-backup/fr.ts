import type { LocalBackupText } from '../../../local-backup-copy.ts';

export default {
  invalidAutosave: 'Sauvegarde auto invalide',
  invalidAutosaveRoom: 'Salle de sauvegarde auto invalide',
  loading: 'Chargement de la récupération locale…',
  saved: 'Copie de récupération locale enregistrée.',
  none: 'Aucune copie de récupération locale pour l’instant.',
  failed: 'Échec de la sauvegarde auto locale. La salle en ligne n’est pas touchée.',
  invalidDesign: 'Conception invalide ; récupération locale non mise à jour.',
  autosaveName: 'Sauvegarde auto de l’atelier {room}',
  tooLarge: 'Fichier de plan trop volumineux',
  invalidId: 'ID de sauvegarde invalide',
  limit: 'Limite de sauvegardes atteinte. Exporte puis supprime d’abord une ancienne sauvegarde.',
  notReady: 'Atelier pas prêt',
  checkpointEditor: 'Connecte-toi comme éditeur pour enregistrer un point de sauvegarde.',
  checkpointName: 'Point de sauvegarde · {title}',
  freeWorkshop: 'Atelier libre',
} satisfies LocalBackupText;
