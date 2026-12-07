import type { Arch } from '../types';
import design from './fragments/fr-design';
import features from './fragments/fr-features';

const arch: Arch = {
  summary:
    "Une seule app Expo tourne sur Android et sur le web et garde chaque liste dans SQLite sur l'appareil. Une liste partagée part aussi dans Firestore, et l'app n'a pas de serveur à elle.",
  parts: [
    {
      name: 'Expo and React Native',
      role: "une seule base de code pour l'app Android et le site, que sert Firebase Hosting.",
    },
    {
      name: 'SQLite',
      role: "chaque liste et chaque article sur l'appareil via expo-sqlite, en wasm dans le navigateur.",
    },
    {
      name: 'Firestore',
      role: 'les listes partagées, les rayons et les parcours des magasins, derrière une connexion anonyme.',
    },
    {
      name: 'Parseur de phrases et dictionnaire d’emoji',
      role: 'des règles sur le téléphone qui coupent une phrase en articles et choisissent emoji et rayon.',
    },
    { name: 'OpenStreetMap', role: 'la recherche de magasin, et le magasin où se trouve le téléphone.' },
    { name: 'Wikipedia and Wikidata', role: 'la ville et ses sites, lus via le Worker de Tripforge quand il répond.' },
    { name: 'Coles and Woolworths', role: 'les prix unitaires, lus dans la recherche du site de chaque enseigne.' },
    { name: 'Google Play', role: 'les pubs AdMob et les achats Supprimer les pubs et Pro via expo-iap.' },
  ],
  flow: [
    'La personne tape ou dicte les articles, et le parseur les sépare.',
    'Le téléphone enregistre chaque article dans SQLite aussitôt.',
    'Partager envoie la liste dans Firestore et ouvre un lien.',
    "L'autre téléphone ouvre le lien et suit la liste dans Firestore.",
    "Une coche sur un téléphone apparaît sur l'autre en 1 ou 2 secondes.",
  ],
  links: [
    {
      to: 'tripforge',
      text: 'Un lien de voyage venu de Tripforge crée une liste de sites et une liste de bagages. La liste de sites renvoie vers Tripforge pour les vols.',
    },
    { to: 'guitar-upscale', text: "Un morceau de Morceaux à apprendre s'ouvre dans Guitar Upscale pour jouer avec." },
    { to: 'Firebase', text: 'Firestore synchronise les listes partagées, et Hosting sert le site.' },
    { to: 'OpenStreetMap', text: 'Nominatim trouve un magasin par son nom, et Overpass trouve le magasin proche.' },
    { to: 'Google Play', text: 'AdMob affiche les pubs, et Play Billing vend Supprimer les pubs et Pro.' },
  ],
  design,
  features,
};

export default arch;
