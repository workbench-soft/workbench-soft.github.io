import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  heading: 'Tes ateliers',
  intro: 'Reprends une construction enregistrée, récupère un plan local ou construis librement dans l’atelier partagé.',
  openFree: 'Ouvrir l’atelier libre',
  openSaved: 'Ouvrir les plans enregistrés',
  free: 'Atelier libre',
  current: 'Atelier actuel',
  resume: 'Reprendre',
  empty: 'Les liens de tes ateliers enregistrés apparaissent ici après la connexion.',
  viewer: 'Mission vérifiée en lecture seule',
  access: 'Accès spectateur · Lecture seule',
  remixOf: 'Remix de la révision : {id}',
  summary: forms(
    'Cible de livraison : ({x}, {y}). {n} seconde au maximum. Budget de pièces : {budget}.',
    'Cible de livraison : ({x}, {y}). {n} secondes au maximum. Budget de pièces : {budget}.',
  ),
  stock: 'Stock de pièces disponible',
  askOwner:
    'Demande au propriétaire un lien joueur pour construire. L’accès spectateur n’inclut jamais la solution privée.',
  close: 'Fermer la mission',
} satisfies typeof en;
