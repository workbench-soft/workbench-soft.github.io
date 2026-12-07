import type { Arch } from '../types';
import design from './fragments/fr-design';
import features from './fragments/fr-features';

const arch: Arch = {
  summary:
    'Un site Next.js statique sur Cloudflare affiche la carte des radars, et Capacitor emballe les mêmes fichiers en apps Android et iPhone. Du code natif en Kotlin et Swift gère les fonctions de conduite, et un petit Worker garde les trajets partagés.',
  parts: [
    {
      name: 'Build des données radars',
      role: 'un script TypeScript en CI qui fusionne chaque nuit les listes des États et de la Nouvelle-Zélande en un seul JSON.',
    },
    {
      name: 'OpenStreetMap',
      role: 'le point de chaque radar, les limites des routes et les limites horaires des zones scolaires.',
    },
    { name: 'Next.js', role: 'un export statique avec la carte, les pages du site et une page par radar.' },
    {
      name: 'Leaflet et MapLibre',
      role: 'Leaflet dessine les radars et les trajets, et MapLibre peint dessous les tuiles OpenFreeMap.',
    },
    { name: 'Cloudflare Worker et KV', role: 'sert le site et garde les trajets que les gens partagent.' },
    {
      name: 'Capacitor et Kotlin',
      role: 'la coque Android, avec des services natifs pour la vitesse, les alertes, les trajets, les itinéraires et Hey Spot.',
    },
    {
      name: 'Photon, Valhalla et TomTom',
      role: 'la recherche de lieux, les itinéraires avec virages et le trafic du jour.',
    },
    {
      name: 'Swift et StoreKit 2',
      role: 'le portage iPhone du code de conduite et d’itinéraire, et les achats sur l’App Store.',
    },
  ],
  flow: [
    'Chaque nuit, une tâche de CI récupère les listes des États et de la Nouvelle-Zélande.',
    'OpenStreetMap ajoute le point et la limite de la route de chaque radar.',
    'Next.js construit le site, et Cloudflare le sert avec le fichier des radars.',
    'Le navigateur choisit la limite de la minute en cours et dessine la carte.',
    'Sur le téléphone, un service natif lit le même fichier et annonce les radars.',
    'Les trajets restent sur le téléphone jusqu’à ce que la personne en partage un.',
  ],
  links: [
    {
      to: 'keeppad',
      text: 'Hey Spot utilise le même modèle de mot d’éveil que keepPad. Une seule app tient le micro pour les deux phrases.',
    },
    { to: 'lumiere-player', text: 'Hey Lumi partage le micro avec Hey Spot grâce à la même bibliothèque d’éveil.' },
    {
      to: 'Google Maps',
      text: 'Démarrer ouvre Google Maps avec les arrêts dans le meilleur ordre, et l’app continue d’alerter.',
    },
    {
      to: 'Google Play',
      text: 'Play Billing vend Supprimer les pubs et SpotTheCam Pro. AdMob affiche la bannière dans l’app.',
    },
    { to: 'GitHub Releases', text: 'Chaque version y dépose l’APK, et le build GitHub se met à jour depuis là.' },
  ],
  design,
  features,
};

export default arch;
