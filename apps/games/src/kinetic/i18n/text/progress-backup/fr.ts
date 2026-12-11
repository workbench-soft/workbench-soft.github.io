import type { ProgressBackupText } from '../../../progress-backup-copy.ts';

export default {
  checking: 'Vérification de la progression enregistrée…',
  failed: 'L’opération sur la progression a échoué.',
  roomRemains: '{message} La progression du salon reste disponible.',
  interrupted: 'Une importation interrompue peut être relancée. Confirmez pour terminer la fusion.',
  ready: 'Les sauvegardes de progression sont prêtes.',
  recoveryUnavailable:
    'Impossible de récupérer la progression enregistrée. Vérifiez le stockage de l’appareil et réessayez.',
  importUnfinished:
    'L’importation de la progression n’est pas terminée. Corrigez l’erreur de stockage et réessayez : {error}',
  storageUnavailable: 'stockage indisponible',
  someRemain: 'Une partie de la progression locale peut subsister. {error}',
  retryStorage: 'Vérifiez le stockage de l’appareil et réessayez.',
  noLocks:
    'Ce navigateur ne peut pas coordonner la suppression de la progression entre onglets. Mettez-le à jour et réessayez. Exportez progression et projets avant d’effacer les données du site dans les réglages du navigateur.',
  invalidBackup: 'Sauvegarde de progression invalide ou non prise en charge',
  invalidCompletions: 'Missions terminées invalides dans la sauvegarde',
  invalidMissionVersion: 'Version de mission invalide dans la sauvegarde',
  duplicateResult: 'Résultat de campagne en double',
  tooLarge: 'La sauvegarde de progression dépasse 5 Mo',
  pendingImport: 'Terminez l’importation en cours avant d’importer un autre fichier.',
  invalidMission: 'Mission terminée invalide',
  invalidVersions: 'Versions de réussite invalides',
  invalidVersion: 'Version de réussite invalide',
  duplicateVersion: 'Version de réussite en double',
  mismatchedMission: 'Les missions terminées ne correspondent pas',
  invalidLegacy: 'Ancien historique de campagne invalide',
} satisfies ProgressBackupText;
