import type en from './en.ts';

export default {
  wall: 'Dans un mur. Placez la pièce dans un espace libre.',
  noBuild: 'Zone interdite. Aucune pièce dans la zone hachurée.',
  buildOnly: 'Construisez seulement dans les zones marquées.',
  socketOnly: 'Dans cette mission, les pièces vont seulement dans les niches.',
  socketKind: 'Cette niche accepte : {kinds}.',
  socketTaken: 'Cette niche contient déjà une pièce. Retirez-la d’abord.',
  adjustRange: 'Cette pièce tourne ou glisse seulement dans sa plage marquée.',
  unused: {
    one: 'Utilisez toutes les pièces avant de lancer : il reste {n} pièce.',
    few: 'Utilisez toutes les pièces avant de lancer : il reste {n} pièces.',
    many: 'Utilisez toutes les pièces avant de lancer : il reste {n} pièces.',
    other: 'Utilisez toutes les pièces avant de lancer : il reste {n} pièces.',
  },
  socketEmpty: 'Remplissez la niche marquée avant de lancer.',
  hazard: 'La bille a touché une zone dangereuse. Changez le parcours et relancez.',
  gateOrder: 'La bille est passée trop tôt par la porte {gate}. Passez les portes dans l’ordre.',
  rejected: 'Le serveur a refusé le coup : {reason}',
} satisfies typeof en;
