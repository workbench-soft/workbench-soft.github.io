import type { Arch } from '../types';
import design from './fragments/de-design';
import features from './fragments/de-features';

const arch: Arch = {
  summary:
    'Astro baut statische Seiten, und eine Preact-App führt den Raum im Browser. Ein Cloudflare Worker liefert die Seiten aus und gibt jedem Raum ein eigenes Durable Object.',
  parts: [
    { name: 'Astro', role: 'die Seiten für Start, Spiele und Infos als statisches HTML für Suchmaschinen.' },
    { name: 'Preact', role: 'die Raum-App mit Lobby, Spielen und Chat.' },
    { name: 'Cloudflare Worker', role: 'liefert die Seiten aus und öffnet den WebSocket jedes Raums.' },
    {
      name: 'Durable Objects',
      role: 'ein Objekt pro Raumcode hält den Zustand in seinem SQLite-Speicher und führt die Timer.',
    },
    {
      name: 'Spielregeln in TypeScript',
      role: 'einfache Klassen für den Raum und die 3 Spiele, getestet ohne Cloudflare.',
    },
    {
      name: 'Gemeinsames Canvas-Modul',
      role: 'hält eine Zeichnung als Liste von Aktionen auf einem Raster von 800 mal 600.',
    },
    { name: 'Capacitor', role: 'packt dieselben Seiten mit einem AdMob-Banner in die Apps für Android und iOS.' },
  ],
  flow: [
    'Der Gastgeber erstellt einen Raum und schickt den Link.',
    'Jeder Spieler öffnet einen WebSocket zum Durable Object des Raums.',
    'Der Raum führt die Spielregeln aus und schickt jedem Spieler den Zustand.',
    'Zeichnungen reisen in Abständen von 80 ms als kleine Aktionen.',
    'Alarme beenden jede Runde, und ein leerer Raum löscht sich nach 30 Minuten.',
  ],
  links: [
    { to: 'Cloudflare', text: 'Workers Free hostet die Seiten und die Räume.' },
    { to: 'Google AdSense', text: 'AdSense zeigt das Banner auf der Website.' },
    { to: 'Google AdMob', text: 'AdMob zeigt das Banner in den Apps für Android und iOS.' },
  ],
  design,
  features,
};

export default arch;
