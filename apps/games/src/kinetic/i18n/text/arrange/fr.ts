import type { ArrangeText } from '../../../arrange-copy.ts';

export default {
  changed: 'La sélection ou l’atelier a changé. Vérifie-la avant de redisposer.',
  sent: 'Disposition de la sélection envoyée.',
  notSent: 'Disposition non envoyée. Vérifie la sélection et réessaie.',
  moveCancelled: 'Déplacement annulé avant de disposer la sélection.',
  reconnect: 'Reconnecte-toi pour disposer les pièces.',
  waitRun: 'Attends l’enregistrement de l’action de simulation avant de disposer les pièces.',
  resetRun: 'Réinitialise la simulation avant de disposer les pièces.',
  viewOnly: 'Les membres en lecture seule ne peuvent pas disposer les pièces.',
  select: 'Sélectionne des pièces modifiables à disposer.',
  unsupported: 'Les outils de disposition sont indisponibles dans cette salle. Reconnecte-toi pour vérifier.',
  unavailable: 'Disposition indisponible pour cette sélection.',
  waitEdit: 'Attends l’enregistrement de la modification avant de disposer les pièces.',
  left: 'Bords gauches',
  center: 'Centres horizontaux',
  right: 'Bords droits',
  top: 'Bords hauts',
  middle: 'Centres verticaux',
  bottom: 'Bords bas',
} satisfies ArrangeText;
