import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  summary: 'Tes missions privées vérifiées',
  intro: 'Retrouve tes révisions vérifiées par nom. Elles restent privées tant que tu ne crées pas de lien joueur.',
  refresh: 'Actualiser la bibliothèque de missions privées',
  load: 'Charger les révisions enregistrées',
  select: 'Choisis une révision enregistrée',
  selected: 'Révision privée choisie',
  budget: 'Budget de pièces du joueur : {n}',
  download: 'Télécharger le défi joueur',
  loading: 'Chargement des révisions enregistrées…',
  opening: 'Chargement de la mission choisie…',
  loaded: forms('{n} révision vérifiée chargée.', '{n} révisions vérifiées chargées.'),
  none: 'Aucune mission privée vérifiée pour l’instant.',
  downloaded: 'Défi joueur téléchargé sans la référence privée.',
} satisfies typeof en;
