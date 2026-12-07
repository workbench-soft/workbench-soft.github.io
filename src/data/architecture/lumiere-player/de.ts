import type { Arch } from '../types';
import design from './fragments/de-design';
import features from './fragments/de-features';

const arch: Arch = {
  summary:
    'Eine Kotlin-App für Android-Handys und Google TV spielt Dateien vom Handy, von einem USB-Stick oder einer SMB-Freigabe mit libVLC. Die Bibliotheken und die Stellen bleiben in SQLite auf dem Gerät, und die APK von GitHub bringt Online-Musik dazu.',
  parts: [
    {
      name: 'Kotlin und Android Views',
      role: 'die Bildschirme für die Fernbedienung und für Touch, in einer App für Handy und TV.',
    },
    { name: 'libVLC', role: 'spielt Video und Musik, liest die Tags und durchsucht die SMB-Freigaben.' },
    {
      name: 'SQLite',
      role: 'die Positionen, die Bibliotheken für Musik, Bücher und Videos und die Stelle in jedem Buch.',
    },
    { name: 'Media3', role: 'die Musiksitzung mit Benachrichtigung, Sperrbildschirm und den Bluetooth-Tasten.' },
    { name: 'WorkManager', role: 'durchsucht die Ordner für Musik, Bücher und Videos im Hintergrund.' },
    { name: 'sherpa-onnx', role: 'der Schlüsselwort-Erkenner, der Hey Lumi auf dem Handy hört.' },
    {
      name: 'Chaquopy und yt-dlp',
      role: 'das Online-Modul mit Namen von MusicBrainz und Ton von YouTube, nur in der GitHub-APK.',
    },
    {
      name: 'Google Play Billing und AdMob',
      role: 'die Käufe Pro und Werbung entfernen und das Banner auf dem Handy.',
    },
  ],
  flow: [
    'Die Person fügt einen Handyordner, einen USB-Stick oder eine SMB-Freigabe hinzu.',
    'Ein Scan im Hintergrund schreibt Namen und Tags in SQLite auf dem Gerät.',
    'Der Startbildschirm zeigt die Dateien, die Songs, die Bücher und die Videos.',
    'Ein Tippen, eine Taste der Fernbedienung oder ein Sprachbefehl wählt, was spielt.',
    'libVLC spielt es ab, und die App speichert dabei die Stelle.',
  ],
  links: [
    { to: 'guitar-upscale', text: 'Tabs finden öffnet Guitar Upscale beim laufenden Song, über einen Android-Link.' },
    { to: 'spotthecam', text: 'Hey Lumi teilt das Mikrofon mit Hey Spot, so gehen beide Sätze zugleich.' },
    {
      to: 'keeppad',
      text: 'Hey Lumi nutzt dasselbe Schlüsselwort-Modell wie Hey Keep und teilt das Mikrofon mit ihm.',
    },
    { to: 'GitHub', text: 'Die APK und ihre Updates kommen aus den Releases auf GitHub.' },
    { to: 'Google Play', text: 'Die Play-Version, ihre Updates und die Käufe Pro und Werbung entfernen.' },
  ],
  design,
  features,
};

export default arch;
