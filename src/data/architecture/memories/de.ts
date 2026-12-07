import type { Arch } from '../types';
import design from './fragments/de-design';
import advanced from './fragments/de-features-advanced';
import core from './fragments/de-features-core';

const arch: Arch = {
  summary:
    'Eine Expo-App für Android, das iPhone und den Browser liest Fotos per WebDAV von einem NAS zu Hause und führt einen eigenen SQLite-Index. Optionale Container auf dem NAS indizieren die Fotos, gruppieren Gesichter und liefern Albumlinks aus.',
  parts: [
    {
      name: 'Expo und React Native',
      role: 'eine Codebasis für die Android-App, die iPhone-App und die Browser-Version.',
    },
    { name: 'expo-sqlite', role: 'der Index auf dem Handy, mit Datum, Ort und Gerät jeder Datei.' },
    { name: 'WebDAV', role: 'die einzige Verbindung zum NAS für Listen, Kopfdaten, Uploads und Verschiebungen.' },
    {
      name: 'Crate folder-rules',
      role: 'die Rust-Regeln für Ordner nach Jahr, Ort und Tag, geteilt mit dem Desktop-Sortierer.',
    },
    { name: 'places.db', role: 'ein Auszug aus GeoNames und OpenStreetMap in der App, der Orte ohne Netz benennt.' },
    { name: 'NAS-Container in Node', role: 'der schnelle Indexer, die Albumseiten und die Browser-App auf dem NAS.' },
    {
      name: 'Gesichtserkennung in Rust',
      role: 'führt YuNet und SFace über tract auf dem NAS aus und gruppiert Gesichter nach Person.',
    },
    {
      name: 'Fotoeditor auf Konva',
      role: 'ein Editor in einer Expo-DOM-Komponente, geteilt mit Shuttrix und dem Desktop.',
    },
  ],
  flow: [
    'Eine Hintergrundaufgabe listet im Abstand einiger Stunden die Ordner des NAS.',
    'Sie liest von jeder neuen Datei nur den Kopf für Datum und GPS.',
    'Die Ortsdatenbank ohne Netz benennt den Ort, und SQLite speichert die Zeile.',
    'Die Aufgabe plant die Erinnerungen für die nächsten 7 Tage.',
    'Die Bildschirme fragen den Index ab und streamen die vollen Fotos vom NAS.',
  ],
  links: [
    {
      to: 'media-organizer',
      text: 'Der Desktop-Sortierer bindet dieselben Rust-Ordnerregeln ein und zeigt denselben Editor.',
    },
    { to: 'shuttrix', text: 'Die Kamera teilt den Fotoeditor, die Ortssuche und die Karte der Spots.' },
    {
      to: 'keeppad',
      text: 'Keeppad schreibt Notizen in das Tagebuch einer Person auf dem NAS, über einen Android-Provider.',
    },
    { to: 'memories-demo-webdav', text: 'Die Prüfung bei Google Play meldet sich an diesem Beispiel-NAS an.' },
    { to: 'Tailscale', text: 'Eine zweite Adresse erreicht das NAS unterwegs. Funnel liefert die Albumlinks aus.' },
  ],
  design,
  features: { ...core, ...advanced },
};

export default arch;
