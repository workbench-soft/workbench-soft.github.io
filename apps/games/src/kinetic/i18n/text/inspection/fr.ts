import type en from './en.ts';

export default {
  noSignal: 'Aucun signal numérique.',
  changed: 'La simulation a changé. Capture à nouveau le lancement en cours.',
  partGone: 'Cette pièce n’est plus disponible. Sélectionne une autre pièce.',
  interrupted: 'Connexion interrompue. Reconnecte-toi pour reprendre l’inspection.',
  off: 'Désactivée. Active-la pour inspecter la vraie physique sans changer ta machine.',
  reconnect: 'Reconnecte-toi pour reprendre l’inspection en direct.',
  unsupported: 'L’inspection en direct n’est pas disponible dans cette salle. Reconnecte-toi pour vérifier.',
  select: 'Sélectionne une pièce pour inspecter son mouvement, ses contacts et son signal.',
  hidden: 'L’inspection se met en pause tant que la page est masquée.',
  active: 'Inspection en direct active. Les mesures se mettent à jour jusqu’à quatre fois par seconde.',
  waiting: 'En attente de l’état de simulation actuel de la pièce sélectionnée…',
  removed: 'Pièce supprimée',
} satisfies typeof en;
