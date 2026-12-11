import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  shortSlackAnchor: [
    'Seilanker mit Durchhang',
    'Gibt dem neuen Seil 42 px Durchhang innerhalb der Höchstlänge. Die Last bewegt sich frei, bis das Seil straff ist.',
  ],
  longSlackAnchor: [
    'Seilanker mit viel Durchhang',
    'Gibt dem neuen Seil 94 px Durchhang innerhalb der Höchstlänge. Mehr Platz lassen, bevor die Last schwingt.',
  ],
  launchSpring: [
    'Vorgespannte Druckfeder',
    'Die Feder startet zusammengedrückt und schiebt verbundene Fracht weg, bis sie ihre Ruhelänge erreicht.',
  ],
  retractSpring: [
    'Vorgespannte Zugfeder',
    'Die Feder startet gespannt und zieht die verbundene Last nach innen zur Ruhelänge.',
  ],
  marbleBasket: ['Murmelkorb', 'Ein offener Behälter mit festem Boden und zwei Seitenwänden hält ankommende Fracht.'],
  paddedBasket: [
    'Gepolsterter Frachtkorb',
    'Ein offener Behälter mit festem Boden und zwei Seitenwänden hält ankommende Fracht.',
  ],
  wideBasket: [
    'Breiter Frachtbehälter',
    'Ein offener Behälter mit festem Boden und zwei Seitenwänden hält ankommende Fracht.',
  ],
  marbleSizer: [
    'Murmel-Sortierschlitz',
    'Ein Sortierschlitz lässt passende Fracht durch und fängt größere an den schrägen Backen ab.',
  ],
  squareSizer: [
    'Kisten-Sortierschlitz',
    'Ein Sortierschlitz lässt passende Fracht durch und fängt größere an den schrägen Backen ab.',
  ],
  lightScale: [
    'Leichte Frachtwaage',
    'Eine feste Wiegeplattform. HIGH, solange die Fracht darauf die markierte Masse erreicht.',
  ],
  heavyScale: [
    'Schwere Frachtwaage',
    'Eine feste Wiegeplattform. HIGH, solange die Fracht darauf die markierte Masse erreicht.',
  ],
  finishBell: ['Zielglocke', 'Ein Treffer läutet die Glocke und schickt leichte Fracht zurück ins Spiel.'],
  finishGong: ['Zielgong', 'Ein breiteres Ziel mit tieferem Klang und sanfterem Abprall als die Glocke.'],
  finishSensor: ['Ziel-Lichtschranke', 'Der Strahl meldet HIGH, sobald Fracht ihn kreuzt, und erlischt beim Reset.'],
  finishCounter: ['Zielzähler · 2', 'Zählt steigende Eingänge und hält ab dem zweiten Impuls HIGH bis zum Reset.'],
  finishFlag: ['Zielflagge', 'Bleibt stehen, bis ein HIGH-Eingang die Flagge senkt. Reset hebt sie wieder.'],
  squeakPad: ['Quietschkissen', 'Ein weiches, federndes Zielkissen quietscht, wenn eine Last darauf landet.'],
} satisfies PartTexts;
