import type { Arch } from '../types';
import design from './fragments/fr-design';
import features from './fragments/fr-features';

const arch: Arch = {
  summary:
    'Une app Next.js tourne dans le navigateur et sur Cloudflare Workers. Capacitor emballe le même build dans les apps Android et iPhone, et le moteur sonore tourne sur l’appareil.',
  parts: [
    {
      name: 'Next.js et React',
      role: 'la page unique avec chaque fonction, rendue une fois par le serveur puis exécutée dans le navigateur.',
    },
    {
      name: 'Moteur sonore',
      role: 'les lecteurs et les enregistreurs hors de React, reliés par un bus d’événements RxJS.',
    },
    {
      name: 'Web Workers',
      role: 'l’horloge du tempo, la recherche de doigtés et la détection d’accords hors du fil principal.',
    },
    {
      name: 'smplr et Web Audio',
      role: 'des instruments General MIDI échantillonnés avec un bus de réverbération et de délai.',
    },
    { name: 'Redux Toolkit', role: 'les réglages et l’état de l’écran, gardés dans le navigateur.' },
    { name: 'Konva', role: 'les canevas du manche, du piano roll et de la tablature.' },
    { name: 'Capacitor', role: 'emballe le build statique dans les apps Android et iPhone avec des plugins natifs.' },
    {
      name: 'Cloudflare Workers et KV',
      role: 'hébergent le build serveur via OpenNext, relaient les sites de morceaux et gardent les morceaux intégrés.',
    },
  ],
  flow: [
    'Un appui, un accord ou un morceau chargé pose des notes sur le bus.',
    'Une horloge en Web Worker cale la lecture, le grattage et le looper.',
    'La bibliothèque smplr joue chaque note à travers la réverbération et le délai.',
    'Les enregistreurs rangent chaque note par tick pour le piano roll et le MIDI.',
    'Morceaux et paroles des sites externes passent par le Worker Cloudflare.',
  ],
  links: [
    { to: 'lumiere-player', text: 'Lumiere Player ouvre le morceau en cours dans Guitar Upscale par un lien.' },
    { to: 'keeppad', text: 'La phrase Hey Guitar utilise le même modèle de mots clés sherpa-onnx que KeepPad.' },
    {
      to: 'Songsterr',
      text: 'Les tablatures Songsterr arrivent par le proxy du Worker et deviennent des fichiers Guitar Pro.',
    },
    { to: 'Google Play', text: 'Google Play vend Pro et Remove ads, et AdMob affiche les pubs.' },
    { to: 'Cloudflare', text: 'Cloudflare Workers héberge le site, et KV garde les morceaux intégrés.' },
  ],
  design,
  features,
};

export default arch;
