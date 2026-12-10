import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  notReadyLocal: 'Le projet local n’est pas prêt. Rouvre-le avant de modifier cette sélection.',
  reconnect: 'Reconnecte-toi pour dupliquer ou supprimer cette sélection.',
  reset: 'Réinitialise la simulation avant de dupliquer ou supprimer une sélection.',
  localSaving: 'Attends la fin de l’enregistrement du projet local avant de modifier cette sélection.',
  localRecover: 'Récupère ou rouvre ce projet local avant de modifier cette sélection.',
  membership: 'Il faut être membre de la salle pour agir sur un groupe.',
  viewer: 'Les spectateurs ne peuvent pas dupliquer ni supprimer une sélection.',
  unsupported: 'Les actions de groupe ne sont pas disponibles dans cette salle. Reconnecte-toi pour vérifier.',
  storageError: 'Le stockage local des modifications est indisponible. Recharge avant de modifier cette sélection.',
  storageLoading: 'Ouverture du stockage local des modifications avant de modifier cette sélection.',
  pending: 'Attends la confirmation de la modification en attente avant de modifier cette sélection.',
  selectTwo:
    'Sélectionne au moins deux pièces modifiables. Les pièces verrouillées de la mission ne peuvent pas changer.',
  duplicateHint: 'Dupliquer chaque pièce sélectionnée et ses connexions internes.',
  deleteHint: 'Supprimer chaque pièce sélectionnée et toutes ses connexions.',
  duplicatingLocal:
    'Duplication de la sélection. Les copies seront sélectionnées après l’enregistrement du projet local.',
  deletingLocal: 'Suppression de la sélection. En attente de l’enregistrement du projet local.',
  duplicatingRoom: 'Duplication de la sélection. Les copies seront sélectionnées quand la salle aura confirmé.',
  deletingRoom: 'Suppression de la sélection. En attente de la confirmation de la salle.',
  duplicated: forms(
    '{n} pièce dupliquée. La salle a confirmé la modification.',
    '{n} pièces dupliquées. La salle a confirmé la modification.',
  ),
  moveCancelled: 'Déplacement du groupe annulé : une pièce sélectionnée ou la simulation a changé.',
  moveUnavailable:
    'Déplacer un groupe demande une salle connectée et modifiable. Réinitialise la simulation pour modifier.',
} satisfies typeof en;
