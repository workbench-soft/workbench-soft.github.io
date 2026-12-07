import type { Arch } from '../types';
import design from './fragments/fr-design';
import features from './fragments/fr-features';

const arch: Arch = {
  summary:
    'Farnear est une seule app web React, emballée en Kotlin pour Android et en Capacitor pour l’iPhone. Un Worker Rust chez Cloudflare relaie les messages scellés de la salle, et l’appel passe en direct entre les appareils.',
  parts: [
    { name: 'React et Vite', role: 'les écrans, la page de salle et la page d’accueil prérendue en 9 langues.' },
    {
      name: 'WebRTC',
      role: 'le son, la vidéo et les canaux de données du tableau, en direct entre 4 appareils au plus.',
    },
    {
      name: 'Worker Rust et Durable Object',
      role: 'un objet par salle relaie les messages scellés et donne les réglages de relais.',
    },
    { name: 'Relais TURN', role: 'portent les médias chiffrés quand un chemin direct entre 2 réseaux échoue.' },
    {
      name: 'Modules du tableau',
      role: 'du TypeScript pur garde les traits, les traits effacés et l’envoi de fichiers hors de React.',
    },
    { name: 'Whisper et MediaPipe', role: 'la parole en texte et le fond vidéo, tous deux sur l’appareil.' },
    {
      name: 'Enveloppe Kotlin',
      role: 'l’app Android autour du site en ligne, avec AdMob, Play Billing et la sonnerie.',
    },
    { name: 'Capacitor et Swift', role: 'l’app iPhone autour du même site, avec StoreKit et la feuille de partage.' },
  ],
  flow: [
    'Un lien de salle porte sa clé, et la page s’ouvre avec elle.',
    'La page rejoint la salle sur le Worker par un WebSocket.',
    'Les appareils échangent offres scellées et chemins réseau via le Worker.',
    'WebRTC relie les appareils en direct, ou par un relais.',
    'Vidéo, son, traits et fichiers circulent entre les appareils.',
  ],
  links: [
    { to: 'Cloudflare', text: 'Le Worker, le Durable Object et un relais TURN tournent dans l’offre gratuite.' },
    { to: 'consdr', text: 'L’enveloppe Android reprend en Kotlin le code AdMob et Play Billing de Consdr.' },
    {
      to: 'Google Play',
      text: 'Play Billing vend Supprimer les pubs et Farnear Pro, et AdMob affiche les pubs Android.',
    },
    { to: 'app-updater', text: 'WBS Updater compare la version installée à la dernière version sur GitHub.' },
    { to: 'Hugging Face', text: 'Le scribe y télécharge une fois les poids de Whisper.' },
  ],
  design,
  features,
};

export default arch;
