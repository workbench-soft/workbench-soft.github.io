import type { SessionPanelText } from './en.ts';

/** French text for `session-panel-copy.ts`. */
export default {
  undo: 'Annuler',
  redo: 'Rétablir',
  retained: {
    one: '{n} modification refusée conservée localement.',
    few: '{n} modifications refusées conservées localement.',
    many: '{n} modifications refusées conservées localement.',
    other: '{n} modifications refusées conservées localement.',
  },
  noneSaved: 'Aucune modification refusée enregistrée.',
  readFailed: 'Impossible de lire les modifications. Réessayez.',
  rejectedTitle: 'Modifications refusées enregistrées',
  loading: 'Chargement…',
  load: 'Charger les modifications',
  chooseSaved: 'Modification enregistrée',
  chooseEdit: 'Choisir une modification',
  historyAction: 'action d’historique enregistrée',
  connectionOrPart: 'connexion ou pièce',
  reviewHistory: 'Examiner l’action',
  reviewRetry: 'Examiner et réessayer',
  original: 'Données d’origine (sélectionnez et copiez pour garder une sauvegarde)',
  speedSummary: '{speed}×, vitesse et temps de simulation',
  timing: 'Temps de simulation',
  speed: 'Vitesse de simulation',
  quarter: 'Quart de vitesse',
  half: 'Demi-vitesse',
  normal: 'Vitesse normale',
  double: 'Vitesse double',
  physics: 'La physique reste à 60 pas fixes par seconde de simulation.',
  stepHelp:
    'Pas avance de 1/60 seconde en pause. Une exécution s’arrête après 120 secondes actives ou simulées. Réinitialiser revient à l’édition à vitesse 1×.',
  notice: 'Avis de l’atelier',
  openAria: 'Ouvrir une mission partagée',
  sharedIntro: 'Ouvrez une mission personnalisée vérifiée sans compte. Votre essai reste sur cet appareil.',
  linkLabel: 'Lien ou code d’accès à la mission',
  open: 'Ouvrir la mission',
  secretNote:
    'Si un lien a été ouvert ici, son secret a été retiré de la barre d’adresse. Gardez le lien d’origine pour le rouvrir.',
} satisfies SessionPanelText;
