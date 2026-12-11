import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
    'Les projets locaux utilisent des versions enregistrées. Ouvre Projets locaux pour restaurer une version antérieure.',
  reconnect: 'Reconnecte-toi pour utiliser ton historique de modifications.',
  membership: 'Il faut être membre de la salle pour utiliser l’historique.',
  viewer: 'Les spectateurs ne peuvent pas annuler ni rétablir de modifications.',
  runBlocked: 'Attends l’action de simulation enregistrée avant d’utiliser l’historique.',
  reset: 'Réinitialise la simulation avant d’annuler ou de rétablir.',
  unsupported: 'Annuler et rétablir ne sont pas disponibles dans cette salle. Reconnecte-toi pour vérifier.',
  storageError: 'Le stockage local des modifications est indisponible. Recharge avant d’utiliser l’historique.',
  storageLoading: 'Ouverture du stockage local des modifications avant d’utiliser l’historique.',
  pending: 'Attends la confirmation de la modification en attente avant d’utiliser l’historique.',
  waiting: 'En attente de ton historique enregistré.',
  undo: 'Annuler',
  redo: 'Rétablir',
  nothingUndo: 'Rien à annuler dans ton historique enregistré.',
  nothingRedo: 'Rien à rétablir dans ton historique enregistré.',
  limitsUndo: 'Annuler ne peut pas restaurer cette modification dans les limites actuelles de la scène.',
  limitsRedo: 'Rétablir ne peut pas restaurer cette modification dans les limites actuelles de la scène.',
  changedUndo: 'Annuler est indisponible, car ces pièces ou connexions ont changé.',
  changedRedo: 'Rétablir est indisponible, car ces pièces ou connexions ont changé.',
  undoSteps: forms('{n} étape à annuler', '{n} étapes à annuler'),
  redoSteps: forms('{n} étape à rétablir', '{n} étapes à rétablir'),
  title: 'Ton historique de modifications',
  changed: 'Ton historique enregistré a changé. Vérifie la dernière action avant de réessayer.',
} satisfies typeof en;
