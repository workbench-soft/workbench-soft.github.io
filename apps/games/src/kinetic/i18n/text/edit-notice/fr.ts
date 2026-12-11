import type { EditNoticeText } from '../../../edit-notice-copy.ts';

export default {
  arrangement: 'Votre disposition est conservée. Vérifiez la sélection actuelle, puis choisissez à nouveau l’action.',
  history:
    'Votre annulation ou rétablissement est conservé. Vérifiez l’historique, puis choisissez à nouveau Annuler ou Rétablir.',
  groupAction: 'L’action de groupe est conservée. Vérifiez les pièces, sélectionnez le groupe et réessayez.',
  groupEdit:
    'Votre modification de groupe est conservée. Vérifiez les pièces, sélectionnez-les et rechoisissez l’action.',
  conflictOnly: 'Seuls les conflits de version peuvent être relancés ici.',
  groupMove:
    'Le déplacement du groupe est conservé. Vérifiez les pièces, sélectionnez-les et déplacez à nouveau le groupe.',
  manual: 'Refaites cette connexion ou suppression à la main.',
  noPartData: 'Les données d’origine de la pièce sont indisponibles.',
  exists: 'Cette pièce existe déjà.',
  partChanged: 'La pièce d’origine a changé ou a disparu. Vérifiez-la et modifiez-la à la main.',
  notAllowed: 'Cette modification n’est pas autorisée dans la mission actuelle.',
  placeLabel: 'Placer {part} en {x}, {y} ({angle}°)',
  moveLabel: 'Déplacer ou tourner {part} en {x}, {y} ({angle}°)',
  editingUnavailable: 'La modification est indisponible.',
  identity: 'Ce brouillon ne correspond pas au salon actuel.',
  confirm: '{label} dans {mission} ? Cela envoie une nouvelle modification à tout le salon.',
  retryCancelled: 'Nouvel essai annulé.',
  retryQueued:
    'Nouvel essai en file. Vérifiez l’état d’enregistrement pour la confirmation. Le brouillon d’origine est conservé.',
  retryNotQueued: 'Nouvel essai non mis en file. Vérifiez l’état d’enregistrement et réessayez.',
  revision: 'Impossible de vérifier la version du salon. Reconnexion avant modification.',
  inviteCopied: 'Invitation copiée. Toute personne ayant le lien peut modifier.',
  copyInvite: 'Copiez le lien d’invitation',
  allowances: 'Tous les quotas de connecteurs sont utilisés.',
  connectHint: 'Choisissez une pièce, lancez sa connexion, puis choisissez une destination compatible.',
  rotationCancelled: 'Rotation annulée.',
  rotationChanged: 'Rotation annulée : la sélection ou l’atelier a changé.',
} satisfies EditNoticeText;
