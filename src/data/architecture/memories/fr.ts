import type { Arch } from '../types';
import design from './fragments/fr-design';
import advanced from './fragments/fr-features-advanced';
import core from './fragments/fr-features-core';

const arch: Arch = {
  summary:
    'Une app Expo pour Android, l’iPhone et le navigateur lit les photos d’un NAS maison en WebDAV et tient son propre index SQLite. Des conteneurs en option sur le NAS indexent les photos, groupent les visages et servent les liens d’album.',
  parts: [
    { name: 'Expo et React Native', role: 'un seul code pour l’app Android, l’app iPhone et la version navigateur.' },
    { name: 'expo-sqlite', role: 'l’index sur le téléphone, avec la date, le lieu et l’appareil de chaque fichier.' },
    { name: 'WebDAV', role: 'le seul lien avec le NAS pour les listes, les en-têtes, les envois et les déplacements.' },
    {
      name: 'Crate folder-rules',
      role: 'les règles Rust des dossiers par année, lieu et jour, partagées avec le trieur de bureau.',
    },
    { name: 'places.db', role: 'un extrait GeoNames et OpenStreetMap dans l’app qui nomme les lieux sans réseau.' },
    { name: 'Conteneurs Node du NAS', role: 'l’indexeur rapide, les pages d’album et l’app navigateur sur le NAS.' },
    {
      name: 'Moteur de visages en Rust',
      role: 'fait tourner YuNet et SFace avec tract sur le NAS et groupe les visages par personne.',
    },
    {
      name: 'Éditeur photo Konva',
      role: 'un seul éditeur dans un composant Expo DOM, partagé avec Shuttrix et le bureau.',
    },
  ],
  flow: [
    'Une tâche de fond liste les dossiers du NAS à quelques heures d’intervalle.',
    'Elle ne lit que l’en-tête de chaque nouveau fichier pour la date et le GPS.',
    'La base de lieux hors ligne nomme le lieu, et SQLite garde la ligne.',
    'La tâche planifie les rappels des 7 prochains jours.',
    'Les écrans interrogent l’index et diffusent les photos complètes depuis le NAS.',
  ],
  links: [
    {
      to: 'media-organizer',
      text: 'Le trieur de bureau utilise les mêmes règles de dossiers en Rust et le même éditeur.',
    },
    { to: 'shuttrix', text: 'L’appareil photo partage l’éditeur, la recherche de lieux et la carte des spots.' },
    {
      to: 'keeppad',
      text: 'Keeppad ajoute des notes au journal d’une personne sur le NAS par un fournisseur Android.',
    },
    { to: 'memories-demo-webdav', text: 'L’examen de Google Play se connecte à ce NAS d’exemple.' },
    { to: 'Tailscale', text: 'Une deuxième adresse atteint le NAS hors de chez soi. Funnel sert les liens d’album.' },
  ],
  design,
  features: { ...core, ...advanced },
};

export default arch;
