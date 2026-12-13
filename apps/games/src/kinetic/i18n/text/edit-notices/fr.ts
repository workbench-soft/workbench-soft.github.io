import type { EditNoticesText } from '../../../edit-notices-copy.ts';

export default {
  moveUnavailable: 'Le déplacement de groupe est indisponible dans cette salle. Reconnecte-toi avant de réessayer.',
  historyUnavailable: 'Annuler et rétablir sont indisponibles dans cette salle. Reconnecte-toi avant de réessayer.',
  groupUnavailable: 'La modification de groupe est indisponible dans cette salle. Reconnecte-toi avant de réessayer.',
  groupActionsUnavailable:
    'La duplication et la suppression de groupe sont indisponibles dans cette salle. Reconnecte-toi avant de réessayer.',
  fitted: 'Scène centrée au zoom minimal. Déplace la vue pour voir les pièces éloignées.',
  outside: 'Toute la sélection doit tenir dans l’atelier. Déplace la vue ou les pièces d’origine et réessaie.',
  noFit:
    'Impossible d’ajouter toute la sélection avec les pièces disponibles, les règles de connexion ou les limites de la scène.',
  notQueued: 'Impossible de mettre en file la modification de la sélection. Attends la synchronisation et réessaie.',
} satisfies EditNoticesText;
