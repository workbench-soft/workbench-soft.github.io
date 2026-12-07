import type { Arch } from '../types';
import design from './fragments/de-design';
import features from './fragments/de-features';

const arch: Arch = {
  summary:
    'Farnear ist eine React-Web-App, für Android in Kotlin und für das iPhone in Capacitor verpackt. Ein Rust-Worker bei Cloudflare reicht die versiegelten Raumnachrichten weiter, und der Anruf läuft direkt zwischen den Geräten.',
  parts: [
    { name: 'React und Vite', role: 'die Screens, die Raumseite und die Startseite, vorgerendert in 9 Sprachen.' },
    { name: 'WebRTC', role: 'Ton, Video und die Datenkanäle der Tafel, direkt zwischen bis zu 4 Geräten.' },
    {
      name: 'Rust-Worker und Durable Object',
      role: 'ein Objekt pro Raum reicht die versiegelten Nachrichten weiter und gibt Relay-Daten aus.',
    },
    {
      name: 'TURN-Relays',
      role: 'tragen die verschlüsselten Medien, wenn ein direkter Weg zwischen 2 Netzen scheitert.',
    },
    {
      name: 'Tafel-Module',
      role: 'reines TypeScript hält Linien, gelöschte Linien und die Dateiübertragung außerhalb von React.',
    },
    { name: 'Whisper und MediaPipe', role: 'Sprache zu Text und der Videohintergrund, beide auf dem Gerät.' },
    { name: 'Kotlin-Hülle', role: 'die Android-App um die Live-Website, mit AdMob, Play Billing und dem Klingeln.' },
    { name: 'Capacitor und Swift', role: 'die iPhone-App um dieselbe Website, mit StoreKit und dem Teilen-Menü.' },
  ],
  flow: [
    'Ein Raumlink trägt seinen Schlüssel, und die Seite öffnet sich damit.',
    'Die Seite tritt dem Raum auf dem Worker per WebSocket bei.',
    'Die Geräte tauschen versiegelte Angebote und Netzwege über den Worker.',
    'WebRTC verbindet die Geräte direkt oder über ein Relay.',
    'Video, Ton, Tafellinien und Dateien fließen zwischen den Geräten.',
  ],
  links: [
    { to: 'Cloudflare', text: 'Worker, Durable Object und ein TURN-Relay laufen im kostenlosen Tarif.' },
    { to: 'consdr', text: 'Die Android-Hülle überträgt den AdMob- und Play-Billing-Code von Consdr nach Kotlin.' },
    {
      to: 'Google Play',
      text: 'Play Billing verkauft Werbung entfernen und Farnear Pro, AdMob zeigt die Android-Werbung.',
    },
    { to: 'app-updater', text: 'WBS Updater vergleicht die installierte Version mit dem neuesten GitHub-Release.' },
    { to: 'Hugging Face', text: 'Der Protokollant lädt die Whisper-Gewichte einmal von dort.' },
  ],
  design,
  features,
};

export default arch;
