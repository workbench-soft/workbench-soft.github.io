import type { Arch } from '../types';
import design from './fragments/fr-design';
import features from './fragments/fr-features';

const arch: Arch = {
  summary:
    'Une seule app Kotlin pour les téléphones Android et Google TV lit les fichiers du téléphone, d’une clé USB ou d’un partage SMB avec libVLC. Les bibliothèques et les positions restent sur l’appareil dans SQLite, et l’APK de GitHub ajoute la musique en ligne.',
  parts: [
    {
      name: 'Kotlin et Android Views',
      role: 'les écrans pour la télécommande et le tactile, dans une app pour le téléphone et la TV.',
    },
    { name: 'libVLC', role: 'lit la vidéo et la musique, lit les tags et parcourt les partages SMB.' },
    {
      name: 'SQLite',
      role: 'les positions, les bibliothèques de musique, de livres et de vidéos, et la position dans chaque livre.',
    },
    {
      name: 'Media3',
      role: 'la session musicale avec la notification, l’écran de verrouillage et les boutons Bluetooth.',
    },
    { name: 'WorkManager', role: 'parcourt les dossiers de musique, de livres et de vidéos en arrière-plan.' },
    { name: 'sherpa-onnx', role: 'le détecteur de mot clé qui entend Hey Lumi sur le téléphone.' },
    {
      name: 'Chaquopy et yt-dlp',
      role: 'le module en ligne avec les noms de MusicBrainz et le son de YouTube, dans l’APK de GitHub seulement.',
    },
    {
      name: 'Google Play Billing et AdMob',
      role: 'les achats Pro et Supprimer les pubs, et la bannière sur le téléphone.',
    },
  ],
  flow: [
    'La personne ajoute un dossier du téléphone, une clé USB ou un partage SMB.',
    'Une analyse en arrière-plan écrit les noms et les tags dans SQLite.',
    'L’écran d’accueil montre les fichiers, les chansons, les livres et les vidéos.',
    'Un toucher, une touche de télécommande ou une commande vocale choisit la lecture.',
    'libVLC lit le fichier, et l’app garde la position au fil de la lecture.',
  ],
  links: [
    {
      to: 'guitar-upscale',
      text: 'Trouver les tabs ouvre Guitar Upscale sur la chanson en cours, par un lien Android.',
    },
    {
      to: 'spotthecam',
      text: 'Hey Lumi partage le micro avec Hey Spot, donc les deux phrases marchent en même temps.',
    },
    { to: 'keeppad', text: 'Hey Lumi utilise le même modèle de mot clé que Hey Keep et partage le micro avec lui.' },
    { to: 'GitHub', text: 'L’APK et ses mises à jour viennent des versions sur GitHub.' },
    { to: 'Google Play', text: 'La version Play, ses mises à jour et les achats Pro et Supprimer les pubs.' },
  ],
  design,
  features,
};

export default arch;
