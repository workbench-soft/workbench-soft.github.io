import type { ReplayLibraryText } from './index.ts';

const fr: ReplayLibraryText = {
  storage: {
    summary: 'Rediffusions enregistrées',
    limit: 'Jusqu’à cinq rediffusions et 1 Mio sur cet appareil. Exporte un fichier pour garder une copie à part.',
    refresh: 'Actualiser les rediffusions enregistrées',
    empty:
      'Aucune rediffusion enregistrée. Ouvre l’aperçu d’une simulation, puis choisis « Enregistrer la rediffusion ».',
    preview: 'Aperçu',
    export: 'Exporter',
    remove: 'Supprimer',
    confirmText: 'Supprimer la rediffusion « {name} » de cet appareil ?',
    name: 'Nom de la rediffusion',
    save: 'Enregistrer la rediffusion',
    exportReplay: 'Exporter la rediffusion',
    exported: 'Fichier de rediffusion exporté.',
    messages: {
      loading: 'Chargement des rediffusions enregistrées…',
      refreshed: 'Rediffusions enregistrées actualisées.',
      loaded: 'Rediffusions enregistrées chargées.',
      saved: 'Rediffusion enregistrée sur cet appareil.',
      removed: 'Rediffusion supprimée.',
      unreadable: 'Une rediffusion enregistrée est illisible.',
      unavailable:
        'Le stockage des rediffusions est indisponible. Tu peux toujours ouvrir l’aperçu et exporter une simulation.',
      full: 'Le stockage des rediffusions est plein. Exporte puis supprime d’abord une ancienne rediffusion.',
      failed: 'Impossible d’enregistrer la rediffusion.',
      exportOnly: 'Le stockage des rediffusions est indisponible. Exporte cet aperçu pour le garder.',
      invalid: 'Rediffusion enregistrée non valide.',
    },
  },
  studio: {
    eyebrow: 'KINETIC / REDIFFUSION',
    title: 'Revoir la simulation',
    close: 'Fermer la rediffusion',
    description:
      'Un aperçu séparé en lecture seule. Parcours une simulation enregistrée sans déplacer de pièces ni valider de progression.',
    capture: 'Capturer la simulation en cours',
    import: 'Importer une rediffusion',
    cancel: 'Annuler la préparation',
    captureHelp: 'La capture inclut le plan et les commandes enregistrées.',
    empty: 'Capture une simulation en pause ou importe un fichier de rediffusion pour commencer.',
    victory: 'Objectif enregistré reproduit',
    timeout: 'Limite de simulation atteinte',
    paused: 'Enregistrement en pause',
    preparedText: '{n} pas physiques préparés.',
    partCount: { one: '{n} pièce', few: '{n} pièces', many: '{n} pièces', other: '{n} pièces' },
    messages: {
      cancelled: 'Préparation annulée. Choisis une simulation à prévisualiser.',
      reading: 'Lecture de la rediffusion…',
      rebuilding: 'Recalcul des pas physiques fixes…',
      ready: 'Rediffusion prête. Ton atelier n’a pas changé.',
      worker: 'Impossible de démarrer le traitement de la rediffusion. Recharge et réessaie.',
      failed: 'Impossible d’ouvrir la rediffusion.',
      size: 'Les fichiers de rediffusion ne doivent pas dépasser 256 Kio.',
      invalid: 'Choisis un fichier JSON de rediffusion Kinetic valide.',
    },
  },
};
export default fr;
