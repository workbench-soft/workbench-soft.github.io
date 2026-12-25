import type { VersionsCopy } from './versions-en';

export const fr: VersionsCopy = {
  current: 'Version actuelle {0}.',
  help: 'Le serveur doit confirmer toutes les modifications avant une sauvegarde ou une restauration. Seule la version précédente reste sur le serveur ; exportez pour une copie durable.',
  openHelp:
    'Une version précédente s’ouvre en lecture seule pour l’export et vous quittez le projet en direct. Rouvrez ensuite l’image actuelle depuis les projets partagés enregistrés.',
  checkpoint: 'Créer un point de sauvegarde',
  checkpointConfirm: 'Sauvegarder et vider l’historique',
  checkpointHelp:
    'Un point de sauvegarde garde les pixels et les objets et commence une nouvelle version partagée. L’historique partagé est effacé et les autres participants doivent rouvrir le projet.',
  refresh: 'Actualiser la version précédente',
  loading: 'Chargement de la version précédente…',
  none: 'Aucune version précédente sur le serveur.',
  beforeResize: 'Version {0} : avant le redimensionnement',
  beforeCheckpoint: 'Version {0} : avant la sauvegarde',
  beforeRestore: 'Version {0} : avant la restauration',
  version: 'Version {0}',
  size: '{0} × {1} pixels. Calques : {2}.',
  expires: 'Copie sur le serveur jusqu’au {0}.',
  open: 'Ouvrir la version précédente pour l’export',
  restore: 'Restaurer cette version',
  restoreConfirm: 'Remplacer l’image partagée',
  restoreHelp:
    'La restauration remplace l’image partagée actuelle et efface l’historique partagé. Les autres participants doivent ouvrir la nouvelle version. Exportez d’abord vos modifications en attente.',
  delete: 'Supprimer la copie du serveur',
  deleteConfirm: 'Supprimer définitivement la copie',
  deleteHelp:
    'Cette version précédente sera supprimée définitivement du service. Exportez-la d’abord. L’image actuelle et les copies locales restent.',
  draftView: 'Brouillon de remplacement · lecture seule',
  versionView: 'Version {0} · lecture seule',
  draftHelp:
    'Voici le remplacement enregistré sur l’appareil, le serveur garde une autre image. Le dessin et les modifications sont désactivés.',
  versionHelp:
    'Cette ancienne copie n’existe que pour cette consultation. Le dessin et les modifications sont désactivés.',
  draftKeep: 'Exportez cette copie pour la garder. Vérifiez ensuite la demande dans les projets partagés enregistrés.',
  versionKeep:
    'Exportez cette copie pour la garder. Rouvrez ensuite l’image actuelle depuis les projets partagés enregistrés.',
  draftResize: 'Un remplacement après redimensionnement est enregistré à part de l’image d’origine.',
  draftCheckpoint: 'Un remplacement après sauvegarde est enregistré à part de l’image d’origine.',
  draftRestore: 'Un remplacement après restauration est enregistré à part de l’image d’origine.',
  acknowledged: 'Le service a accepté ce remplacement. Reconnectez-vous pour ouvrir la nouvelle version.',
  rejected:
    'Le service n’a pas accepté cette demande. Exportez le brouillon avant de le supprimer. Vous pourrez ensuite rejoindre le projet actuel.',
  unconfirmed:
    'La réponse du service n’est pas confirmée. Exportez le brouillon ou vérifiez la demande avant de le retirer.',
  blocked: 'Ce brouillon ne peut pas être envoyé. Exportez-le avant de le supprimer.',
  openDraft: 'Ouvrir le brouillon pour l’export',
  retry: 'Relancer le remplacement',
  retryConfirm: 'Envoyer le remplacement',
  retryHelp:
    'Le même remplacement est renvoyé. S’il était déjà accepté, le service renvoie le résultat. Sinon il remplace l’image partagée et vide l’historique, si la version d’origine est encore actuelle.',
  discard: 'Supprimer le brouillon de remplacement',
  discardConfirm: 'Supprimer seulement ce brouillon',
  discardRejected:
    'Seule la demande refusée est supprimée. Exportez les deux copies si besoin. La copie du serveur reste ; reconnectez-vous pour ouvrir l’image actuelle.',
  discardHelp:
    'Le brouillon de remplacement est supprimé de cet appareil. Exportez-le d’abord. L’image d’origine et ses modifications en attente restent.',
  savedHelp:
    'Une copie s’ouvre en lecture seule et rien n’est envoyé au service. La reconnexion vérifie votre accès et peut envoyer les modifications en attente.',
  refreshSaved: 'Actualiser les projets',
  loadingSaved: 'Chargement des projets…',
  noSaved: 'Aucun projet partagé sur cet appareil.',
  access: 'Votre accès a changé. Ouvrez une copie pour garder votre image avant de rejoindre une autre session.',
  commit: 'Le service a refusé certaines modifications. Ouvrez une copie pour les garder.',
  network: 'Le service était injoignable. Reconnectez-vous ou ouvrez la copie.',
  storage: 'Le stockage local signale un problème. Exportez une copie de l’image disponible.',
  generation:
    'Le projet partagé a une version plus récente après un redimensionnement ou une restauration. Cette copie et ses modifications restent à part pour l’export.',
  savedVersion: 'Version enregistrée {0}, version actuelle {1}.',
  openOriginal: 'Ouvrir la copie d’origine pour l’export',
  openCached: 'Ouvrir la copie pour l’export',
  retryChanges: 'Se reconnecter et renvoyer',
  reconnect: 'Se reconnecter au projet',
  openCurrent: 'Ouvrir le projet partagé actuel',
  openCurrentConfirm: 'Ouvrir la version actuelle',
  openCurrentHelp:
    'La dernière image du serveur s’ouvre dans une session à part. Cette copie, les modifications en attente et le brouillon restent disponibles pour l’export. Ces modifications ne seront pas envoyées.',
  forget: 'Oublier le projet sur cet appareil',
  forgetConfirm: 'Supprimer la copie et les modifications',
  forgetHelp:
    'La copie, les modifications en attente et le brouillon sont supprimés de cet appareil. Exportez d’abord des copies. Le projet du serveur ne change pas.',
};
