import type en from './en.ts';

export default {
  invalid: 'Sélectionne des pièces valides et distinctes pour cette action.',
  locked: 'Une pièce sélectionnée est verrouillée, absente ou modifiée. Vérifie la sélection et réessaie.',
  incompatible: 'La sélection contient des connexions incompatibles.',
  duplicate: 'La sélection contient des connexions en double.',
  wires: 'Dupliquer la sélection dépasse le budget de fils de signal.',
  hoses: 'Dupliquer la sélection dépasse le budget de tuyaux d’air.',
  springs: 'Dupliquer la sélection dépasse le budget de ressorts.',
  joints: 'Dupliquer la sélection dépasse le budget de liaisons rigides.',
  drives: 'Dupliquer la sélection dépasse le budget de liaisons d’entraînement.',
  ropes: 'Dupliquer la sélection dépasse le budget de cordes.',
} satisfies typeof en;
