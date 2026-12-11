import type { WorkbenchNoticeText } from '../../../workbench-notice-copy.ts';

export default {
  connecting: 'Connexion au salon en cours. Réessayez une fois connecté.',
  helpFailed: 'L’aide n’a pas pu se charger. Vérifiez votre connexion et rouvrez l’aide.',
  moveBeforeMode: 'Déplacement annulé avant le changement de mode de simulation.',
  moveResized: 'Déplacement annulé car l’établi a changé de taille.',
  offline: 'HORS LIGNE',
  fixLinks: 'CORRIGER LES LIENS',
  phases: { edit: 'ÉDITION', running: 'EN MARCHE', paused: 'EN PAUSE', victory: 'VICTOIRE', timeout: 'TEMPS ÉCOULÉ' },
  run: 'Lancer la machine',
  resume: 'Reprendre',
  runAgain: 'Relancer',
  checkingProfile: 'Vérification du profil…',
  profileUnavailable: 'Profil indisponible. Réessayez.',
  invalidShare: 'Saisissez un lien de mission ou un code d’accès valide.',
} satisfies WorkbenchNoticeText;
