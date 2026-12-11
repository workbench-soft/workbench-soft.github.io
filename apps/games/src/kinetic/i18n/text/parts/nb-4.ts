import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  limitSwitch: ['Endebryter', 'Solid bryter. HIGH så lenge et legeme i bevegelse presser mot den.'],
  adjustableTimer: ['Justerbar tidtaker', 'Sett en forsinkelse på 1 til 600 tikk i inspektøren før kjøring.'],
  manualSwitch: [
    'Manuell bryter',
    'Sett startstillingen i redigeringsmodus eller slå bryteren om i inspektøren under kjøring.',
  ],
  relay: ['Relé · 0 s', 'Sender en tilkoblet inngang videre med en gang. Slår seg av når inngangen går LOW.'],
  timerFast: ['Tidtaker · 0.1 s', 'Krever HIGH på inngangen uten brudd i 0.1 sekund. Nullstilles straks ved LOW.'],
  timerSecond: ['Tidtaker · 1 s', 'Krever HIGH på inngangen uten brudd i 1 sekund. Nullstilles straks ved LOW.'],
  timerLong: ['Tidtaker · 2 s', 'Krever HIGH på inngangen uten brudd i 2 sekunder. Nullstilles straks ved LOW.'],
  setResetLatch: [
    'SR-lås',
    'Koble SET og RESET hver for seg. Starter på LOW og holder når begge er LOW. RESET vinner hvis begge er HIGH.',
  ],
  tickRegister: [
    'Tikkregister',
    'Gir ut inngangen fra forrige tikk. Starter på LOW. Tilbakekobling er bare lov gjennom et register.',
  ],
  clock: ['Klokke · 1 Hz', 'Lager en firkantbølge: 0.5 s HIGH og 0.5 s LOW.'],
  edgeDetector: ['Flankedetektor', 'Ett tikk HIGH ved hver stigende flanke.'],
  pulseGenerator: [
    'Puls · 0.1 s',
    'Lager en puls på seks tikk ved hver stigende flanke. En ny flanke forlenger pulsen.',
  ],
  toggleLatch: ['Vippelås', 'Starter på LOW og skifter én gang ved hver stigende flanke. Reset nullstiller den.'],
  counterThree: ['Teller · 3', 'Teller stigende flanker og blir HIGH etter den tredje til den nullstilles.'],
  debounce: ['Prelldemper · 0.1 s', 'Krever seks like målinger av den nye inngangen på rad før utgangen endres.'],
  sensor: ['Optisk sensor', 'Slår seg på og blir på når en ting i bevegelse krysser strålen.'],
  contactSensor: [
    'Kortvarig kontaktsensor',
    'Sender signal bare så lenge minst én ting i bevegelse ligger i sensorområdet.',
  ],
  timer: ['Forsinkelsesrelé · 0.35 s', 'Sender et innkommende elektrisk signal videre etter 0.35 sekunder.'],
  switchedFan: ['Styrt vifte', 'Blåser bare etter at den har fått et signal.'],
  switchedMagnet: ['Styrt magnet', 'Trekker til seg jern og stål bare når den har strøm.'],
} satisfies PartTexts;
