import type en from './en.ts';

export default {
  requestFailed: 'La requête de profil a échoué ({status}).',
  progressUnavailable: 'Progression du profil indisponible.',
  invalidProfile: 'Réponse de profil invalide.',
  enterCode: 'Saisis le code de transfert complet.',
  invalidIdentity: 'Identité de profil invalide.',
  invalidDeletion: 'Confirmation de suppression du profil invalide.',
  invalidTransfer: 'Réponse de transfert invalide.',
  linkChanged: 'Le lien de l’atelier ou la session du profil a changé. Actualise et réessaie.',
  unlinkUnavailable: 'Impossible de délier l’atelier pour l’instant ({status}).',
  invalidUnlink: 'Réponse invalide lors du déliage de l’atelier.',
  invalidLink: 'Réponse invalide lors de la liaison de l’atelier.',
  linkLimit: 'Limite de liens d’atelier ou de profil atteinte. Les liens existants restent disponibles.',
  alreadyLinked: 'Atelier déjà lié ou session du profil modifiée. Actualise et réessaie.',
  linkUnavailable: 'Impossible de lier l’atelier pour l’instant ({status}).',
} satisfies typeof en;
