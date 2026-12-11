import type { CampaignNotebookText } from '../../../campaign-notebook-copy.ts';

export default {
  loading: 'Chargement de la progression sur cet appareil…',
  partial: 'Une partie de la progression enregistrée est indisponible. Rouvre la campagne pour réessayer.',
  stored: 'La progression est stockée sur cet appareil. Les victoires partagées sont enregistrées par le serveur.',
  hintUnavailable: 'Indice de construction indisponible.',
  hintInvalid: 'Réponse d’indice de construction invalide.',
  hintNotSaved: 'Indice affiché. Impossible d’enregistrer l’historique des indices sur cet appareil.',
  hintFailed: 'Impossible de charger l’indice de construction. Réessaie.',
  invalidIdentity: 'Identité de mission invalide',
  invalidRecord: 'Entrée du carnet de campagne invalide',
  mismatchedBest: 'Meilleur résultat de campagne incohérent',
  mismatchedVersions: 'Versions de campagne incohérentes',
  invalidResult: 'Résultat de campagne invalide',
  invalidInventory: 'Inventaire du résultat de campagne invalide',
  inventoryCount: 'L’inventaire du résultat de campagne ne correspond pas au nombre de pièces',
  invalidRun: 'Exécution observée invalide',
  invalidHintStage: 'Étape d’indice invalide',
} satisfies CampaignNotebookText;
