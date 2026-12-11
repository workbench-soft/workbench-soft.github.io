import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  limitSwitch: ['Endschalter', 'Fester Schalter. HIGH, solange ein bewegter Körper dagegen drückt.'],
  adjustableTimer: [
    'Einstellbarer Timer',
    'Vor dem Start im Inspektor eine Verzögerung von 1 bis 600 Ticks einstellen.',
  ],
  manualSwitch: [
    'Handschalter',
    'Den Startzustand im Bearbeiten-Modus setzen oder während des Laufs im Inspektor umschalten.',
  ],
  relay: ['Relais · 0 s', 'Gibt einen verbundenen Eingang sofort weiter. Schaltet ab, wenn der Eingang auf LOW geht.'],
  timerFast: ['Timer · 0.1 s', 'Braucht 0.1 Sekunden lang durchgehend HIGH am Eingang. Bei LOW sofort zurückgesetzt.'],
  timerSecond: ['Timer · 1 s', 'Braucht 1 Sekunde lang durchgehend HIGH am Eingang. Bei LOW sofort zurückgesetzt.'],
  timerLong: ['Timer · 2 s', 'Braucht 2 Sekunden lang durchgehend HIGH am Eingang. Bei LOW sofort zurückgesetzt.'],
  setResetLatch: [
    'SR-Flipflop',
    'SET und RESET getrennt anschließen. Startet auf LOW und hält, wenn beide LOW sind. Sind beide HIGH, gewinnt RESET.',
  ],
  tickRegister: [
    'Tick-Register',
    'Gibt den Eingang des vorigen Ticks aus. Startet auf LOW. Rückkopplung nur über ein Register.',
  ],
  clock: ['Takt · 1 Hz', 'Erzeugt ein Rechtecksignal: 0.5 s HIGH und 0.5 s LOW.'],
  edgeDetector: ['Flankendetektor', 'Einen Tick HIGH bei jeder steigenden Flanke.'],
  pulseGenerator: [
    'Impuls · 0.1 s',
    'Erzeugt bei jeder steigenden Flanke einen Impuls von sechs Ticks. Eine neue Flanke verlängert ihn.',
  ],
  toggleLatch: ['Umschalt-Flipflop', 'Startet auf LOW und schaltet bei jeder steigenden Flanke um. Reset löscht ihn.'],
  counterThree: ['Zähler · 3', 'Zählt steigende Flanken und bleibt nach der dritten bis zum Reset auf HIGH.'],
  debounce: [
    'Entpreller · 0.1 s',
    'Ändert den Ausgang erst nach sechs gleichen Messungen des neuen Eingangs in Folge.',
  ],
  sensor: ['Lichtschranke', 'Schaltet dauerhaft ein, wenn ein bewegtes Objekt den Strahl kreuzt.'],
  contactSensor: [
    'Tastender Kontaktsensor',
    'Sendet nur ein Signal, solange mindestens ein bewegtes Objekt im Messbereich liegt.',
  ],
  timer: ['Verzögerungsrelais · 0.35 s', 'Gibt ein eingehendes elektrisches Signal nach 0.35 Sekunden weiter.'],
  switchedFan: ['Schaltbares Gebläse', 'Bläst erst, wenn ein Signal ankommt.'],
  switchedMagnet: ['Schaltbarer Magnet', 'Zieht Eisen und Stahl nur an, wenn er Strom hat.'],
} satisfies PartTexts;
