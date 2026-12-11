import type en from './en.ts';

export default {
  summary: 'Récupération locale automatique',
  intro: 'Dernier plan confirmé de l’atelier public sur cet appareil. N’écrase jamais la salle en ligne.',
  revision: 'Révision {rev}',
  parts: { one: '{n} pièce', few: '{n} pièces', many: '{n} pièces', other: '{n} pièces' },
  failed: 'Échec de la récupération.',
  export: 'Exporter la sauvegarde auto',
  keep: 'Garder comme sauvegarde nommée',
  kept: 'Sauvegarde nommée enregistrée.',
  confirmFork: 'Récupérer ce plan dans un nouvel atelier privé ?',
  created: 'Atelier créé.',
  fork: 'Récupérer dans un nouvel atelier',
} satisfies typeof en;
