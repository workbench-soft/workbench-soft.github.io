import type { Arch } from '../types';
import design from './fragments/de-design';
import features from './fragments/de-features';

const arch: Arch = {
  summary:
    'Eine statische Next.js-Seite auf Cloudflare zeigt die Blitzerkarte, und Capacitor packt dieselben Dateien in die Apps für Android und das iPhone. Nativer Code in Kotlin und Swift steuert die Fahrfunktionen, und ein kleiner Worker speichert geteilte Fahrten.',
  parts: [
    {
      name: 'Blitzerdaten-Build',
      role: 'ein TypeScript-Skript in der CI, das jede Nacht die Listen der Bundesstaaten und Neuseelands zu einer JSON-Datei zusammenführt.',
    },
    {
      name: 'OpenStreetMap',
      role: 'der Punkt jedes Blitzers, die Tempolimits und die zeitlichen Limits der Schulzonen.',
    },
    { name: 'Next.js', role: 'ein statischer Export mit der Karte, den Seiten und einer Seite pro Blitzer.' },
    {
      name: 'Leaflet und MapLibre',
      role: 'Leaflet zeichnet Blitzer und Fahrten, und MapLibre malt darunter die Kacheln von OpenFreeMap.',
    },
    { name: 'Cloudflare Worker und KV', role: 'liefert die Seite aus und speichert geteilte Fahrten.' },
    {
      name: 'Capacitor und Kotlin',
      role: 'die Android-Hülle mit nativen Diensten für Tempo, Warnungen, Fahrten, Routen und Hey Spot.',
    },
    { name: 'Photon, Valhalla und TomTom', role: 'Ortssuche, Routen mit Abbiegehinweisen und der Verkehr des Tages.' },
    { name: 'Swift und StoreKit 2', role: 'die iPhone-Fassung des Fahr- und Routencodes und die Käufe im App Store.' },
  ],
  flow: [
    'Jede Nacht holt ein CI-Job die Blitzerlisten der Staaten und Neuseelands.',
    'OpenStreetMap ergänzt Punkt und Tempolimit jedes Blitzers.',
    'Next.js baut die Seite, und Cloudflare liefert sie mit der Blitzerdatei aus.',
    'Der Browser wählt das Limit der aktuellen Minute und zeichnet die Karte.',
    'Auf dem Handy liest ein nativer Dienst dieselbe Datei und warnt vor Blitzern.',
    'Fahrten bleiben auf dem Handy, bis die Person eine teilt.',
  ],
  links: [
    {
      to: 'keeppad',
      text: 'Hey Spot nutzt dasselbe Weckwortmodell wie keepPad. Eine App hält das Mikrofon für beide Sätze.',
    },
    { to: 'lumiere-player', text: 'Hey Lumi teilt sich das Mikrofon mit Hey Spot über dieselbe Weckwort-Bibliothek.' },
    {
      to: 'Google Maps',
      text: 'Start öffnet Google Maps mit den Stopps in der besten Reihenfolge, und die App warnt weiter.',
    },
    {
      to: 'Google Play',
      text: 'Play Billing verkauft Werbung entfernen und SpotTheCam Pro. AdMob zeigt das Banner in der App.',
    },
    {
      to: 'GitHub Releases',
      text: 'Jedes Release legt dort die APK ab, und der GitHub-Build aktualisiert sich daraus selbst.',
    },
  ],
  design,
  features,
};

export default arch;
