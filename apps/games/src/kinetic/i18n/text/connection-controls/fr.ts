import type en from './en.ts';

export default {
  connectTo: 'Connecter à {port}',
  disconnectAll: 'Détacher tous les liens de la pièce choisie',
  wires: 'Fils',
  output: 'Sortie choisie',
  drives: 'Transmissions',
  ropes: 'Cordes',
  hoses: 'Tuyaux d’air',
  welds: 'Liaisons rigides',
  overlap: {
    one: '{n} pièce qui se chevauche est surlignée. Vérifie les collisions involontaires avant de lancer.',
    few: '{n} pièces qui se chevauchent sont surlignées. Vérifie les collisions involontaires avant de lancer.',
    many: '{n} pièces qui se chevauchent sont surlignées. Vérifie les collisions involontaires avant de lancer.',
    other: '{n} pièces qui se chevauchent sont surlignées. Vérifie les collisions involontaires avant de lancer.',
  },
  hoist: 'Le palan a besoin de deux charges distinctes sous ses ports gauche et droit, à leur longueur de connexion.',
  rope: 'Une corde est invalide ou tendue au-delà de sa longueur maximale. Rapproche ses extrémités.',
  transmission: 'Certains engrenages ou poulies sont hors de portée. Ajuste leur espacement avant de lancer.',
  picker: 'Connexions de la pièce choisie',
  choose: 'Choisis une connexion',
  remove: 'Supprimer la connexion choisie',
} satisfies typeof en;
