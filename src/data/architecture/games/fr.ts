import type { Arch } from '../types';
import design from './fragments/fr-design';
import features from './fragments/fr-features';

const arch: Arch = {
  summary:
    'Astro construit des pages statiques, et une app Preact fait tourner la salle dans le navigateur. Un seul Worker Cloudflare sert les pages et donne à chaque salle son propre Durable Object.',
  parts: [
    { name: 'Astro', role: 'les pages d’accueil, de jeu et d’infos en HTML statique pour les moteurs de recherche.' },
    { name: 'Preact', role: 'l’app de la salle avec le salon, les jeux et le chat.' },
    { name: 'Cloudflare Worker', role: 'sert les pages et ouvre le WebSocket de chaque salle.' },
    {
      name: 'Durable Objects',
      role: 'un objet par code de salle garde l’état dans son stockage SQLite et gère les minuteurs.',
    },
    {
      name: 'Règles du jeu en TypeScript',
      role: 'des classes simples pour la salle et les 3 jeux, testées hors de Cloudflare.',
    },
    {
      name: 'Module de canevas partagé',
      role: 'garde un dessin comme une liste d’actions sur une grille de 800 sur 600.',
    },
    { name: 'Capacitor', role: 'emballe les mêmes pages dans les apps Android et iOS avec une bannière AdMob.' },
  ],
  flow: [
    'L’hôte crée une salle et envoie le lien.',
    'Chaque joueur ouvre un WebSocket vers le Durable Object de la salle.',
    'La salle applique les règles et envoie l’état à chaque joueur.',
    'Les dessins voyagent en petites actions à intervalles de 80 ms.',
    'Des alarmes closent les tours, et une salle vide s’efface après 30 minutes.',
  ],
  links: [
    { to: 'Cloudflare', text: 'Workers Free héberge les pages et les salles.' },
    { to: 'Google AdSense', text: 'AdSense affiche la bannière sur le site web.' },
    { to: 'Google AdMob', text: 'AdMob affiche la bannière dans les apps Android et iOS.' },
  ],
  design,
  features,
};

export default arch;
