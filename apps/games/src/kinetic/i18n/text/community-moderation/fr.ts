import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  title: 'Modération de la communauté',
  intro:
    'Vérifie les révisions exactes des missions et les signalements. Seules les missions approuvées apparaissent dans le catalogue public.',
  refresh: 'Actualiser la file de vérification',
  awaiting: forms('{n} mission en attente de vérification', '{n} missions en attente de vérification'),
  none: 'Aucune mission en attente de vérification.',
  flagged: 'Signalée, masquée',
  pending: 'En attente',
  reports: forms('{n} signalement', '{n} signalements'),
  inspect: 'Examiner la mission',
  inspectLabel: 'Examiner {title}',
  loading: 'Chargement de la file de vérification…',
  checking: 'Contrôle de la révision immuable de la mission…',
  deciding: 'Envoi de la décision…',
  approved: 'Mission approuvée pour le catalogue de la communauté.',
  rejected: 'Mission refusée. Elle reste privée.',
  detail: {
    label: 'Examiner la mission pour la modération',
    revision: 'Révision : {id}',
    remix: 'Remix de la révision : {id}',
    flagged: 'Masquée après signalement',
    pending: 'En attente de première vérification',
    concerns: 'Problèmes signalés ({n})',
    noReports: 'Aucun signalement.',
    scene: 'Scène de départ et objectif',
    objective: 'Livrer en ({x}, {y}) en {seconds} s. Budget de pièces : {budget}.',
    stock: 'Stock disponible',
    legend: 'Vérifier cette révision exacte',
    confirm: 'J’ai vérifié le texte public, la mission et les signalements.',
    approve: 'Approuver pour la communauté',
    reject: 'Refuser la mission',
    back: 'Retour à la file de vérification',
  },
} satisfies typeof en;
