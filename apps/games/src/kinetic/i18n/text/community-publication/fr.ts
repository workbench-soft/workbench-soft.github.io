import type en from './en.ts';

export default {
  states: {
    pending: 'En attente de modération',
    approved: 'Approuvée, visible dans la communauté',
    flagged: 'Masquée en attendant une autre vérification',
    rejected: 'Refusée, non publique',
    withdrawn: 'Retirée, non publique',
  },
  summary: 'Publier dans la communauté',
  intro: 'Seule la révision immuable choisie est vérifiée. Les références et indices privés restent privés.',
  check: 'Voir le statut dans la communauté',
  refresh: 'Actualiser le statut dans la communauté',
  status: 'Statut dans la communauté : {state}',
  private: 'Privée, non soumise',
  expiry:
    'Les données de vérification expirent après 30 jours. Une nouvelle soumission lance alors une nouvelle vérification.',
  confirmLegend: 'Confirmer la soumission publique',
  approvalNote: 'Une fois approuvés, ce défi exact, son titre et sa description sont visibles par tous.',
  consent: 'J’ai relu le texte public et je veux soumettre cette révision.',
  submit: 'Soumettre à la communauté',
  removeLegend: 'Retirer de la communauté',
  withdrawNote:
    'Le retrait masque aussitôt cette fiche. Sa copie dans la communauté et son historique de vérification sont supprimés après 30 jours. Les défis déjà téléchargés ne peuvent pas être récupérés.',
  confirmWithdraw: 'Confirmer le retrait de cette fiche.',
  withdraw: 'Retirer la fiche de la communauté',
  checking: 'Vérification du statut de publication…',
  updated: 'Statut de publication mis à jour.',
  disabled: 'La publication dans la communauté n’est pas activée.',
  submitting: 'Envoi de la révision pour vérification…',
  received: 'Soumission reçue. Consulte le statut de vérification ci-dessous.',
  withdrawing: 'Retrait de la fiche de la communauté…',
  withdrawn: 'Fiche retirée de la communauté. Ta révision privée reste inchangée.',
} satisfies typeof en;
