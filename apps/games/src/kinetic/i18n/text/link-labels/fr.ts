import type en from './en.ts';

export default {
  missing: 'Pièce manquante',
  hoseOut: 'Tuyau SORTIE AIR vers {name}',
  hoseIn: 'Tuyau ENTRÉE AIR depuis {name}',
  wireTo: 'Fil vers {name}',
  wireFrom: 'Fil depuis {name}',
  hoistLeft: 'Port de levage gauche vers {name}',
  hoistRight: 'Port de levage droit vers {name}',
  weld: 'Liaison rigide vers {name}',
  rack: 'Crémaillère vers {name}',
  rope: 'Corde ({length} px) vers {name}',
  gear: 'Engrenage vers {name}',
  belt: 'Courroie vers {name}',
  spring: 'Ressort vers {name}',
  choose: 'Choisis une connexion à supprimer.',
} satisfies typeof en;
