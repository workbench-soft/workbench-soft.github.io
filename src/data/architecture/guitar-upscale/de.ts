import type { Arch } from '../types';
import design from './fragments/de-design';
import features from './fragments/de-features';

const arch: Arch = {
  summary:
    'Eine Next.js-App läuft im Browser und auf Cloudflare Workers. Capacitor packt denselben Build in die Android-Apps und die iPhone-App, und die Klangmaschine läuft auf dem Gerät.',
  parts: [
    {
      name: 'Next.js und React',
      role: 'die eine Seite mit jeder Funktion, einmal vom Server gerendert und dann im Browser ausgeführt.',
    },
    {
      name: 'Klangmaschine',
      role: 'die Player und Rekorder außerhalb von React, verbunden über einen Event-Bus mit RxJS.',
    },
    { name: 'Web Workers', role: 'der Taktgeber, die Griffsuche und die Akkorderkennung abseits des Hauptthreads.' },
    { name: 'smplr und Web Audio', role: 'gesampelte General-MIDI-Instrumente mit einem Bus für Hall und Delay.' },
    { name: 'Redux Toolkit', role: 'die Einstellungen und der Zustand des Bildschirms, gespeichert im Browser.' },
    { name: 'Konva', role: 'die Canvas-Flächen für Griffbrett, Piano Roll und Tabulatur.' },
    {
      name: 'Capacitor',
      role: 'packt den statischen Build mit nativen Plugins in die Android-Apps und die iPhone-App.',
    },
    {
      name: 'Cloudflare Workers und KV',
      role: 'hosten den Server-Build über OpenNext, leiten die Songseiten weiter und halten die eingebauten Songs.',
    },
  ],
  flow: [
    'Ein Tippen, ein Akkord oder ein geladener Song legt Noten auf den Event-Bus.',
    'Ein Taktgeber im Web Worker hält Wiedergabe, Anschlag und Looper im Takt.',
    'Die Bibliothek smplr spielt jede Note durch Hall und Delay.',
    'Die Rekorder legen jede Note nach Tick für Piano Roll und MIDI ab.',
    'Songs und Texte fremder Seiten kommen über den Worker auf Cloudflare.',
  ],
  links: [
    { to: 'lumiere-player', text: 'Lumiere Player öffnet den laufenden Song über einen Link in Guitar Upscale.' },
    { to: 'keeppad', text: 'Die Phrase Hey Guitar nutzt dasselbe Schlüsselwortmodell von sherpa-onnx wie KeepPad.' },
    { to: 'Songsterr', text: 'Tabs von Songsterr kommen über den Proxy im Worker und werden zu Guitar-Pro-Dateien.' },
    { to: 'Google Play', text: 'Google Play verkauft Pro und Remove ads, und AdMob zeigt die Werbung.' },
    { to: 'Cloudflare', text: 'Cloudflare Workers hosten die Seite, und KV hält die eingebauten Songs.' },
  ],
  design,
  features,
};

export default arch;
