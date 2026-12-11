import type en from './en.ts';

export default {
  manage: 'Gérer le partage de la mission',
  note: 'Les liens donnent accès à cette révision précise pendant sept jours. La solution de référence reste privée.',
  legend: 'Partager une révision vérifiée',
  revision: 'Révision à partager',
  mode: 'Mode d’accès',
  options: {
    player: 'Joueur : construire et tester en local',
    viewer: 'Spectateur : consulter seulement',
    editor: 'Éditeur : créer un remix privé',
  },
  modes: { player: 'joueur', viewer: 'spectateur', editor: 'éditeur' },
  generate: 'Créer ou remplacer le lien {mode}',
  revoke: 'Révoquer le lien {mode}',
  copy: 'Copie ce lien {mode}',
  expires: 'Expire le {time}.',
  keep: 'Garde ce lien en lieu sûr. Le serveur ne le stocke pas en clair.',
  generating: 'Création du lien {mode}…',
  revoking: 'Révocation de l’accès…',
  ready: 'Lien prêt. Tout ancien lien pour cette révision et ce mode ne marche plus.',
  revoked: 'Lien révoqué. Les copies déjà téléchargées restent.',
  editorRegion: 'Éditeur de mission partagée',
  editorIntro:
    'Accès éditeur · Crée ton propre brouillon privé à partir de ta construction. La mission d’origine ne peut pas être modifiée.',
} satisfies typeof en;
