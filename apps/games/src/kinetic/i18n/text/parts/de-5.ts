import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  switchedBelt: ['Schaltbares Förderband', 'Läuft los, sobald ein Signal ankommt.'],
  switchedHamster: [
    'Ausgelöstes Hamsterrad',
    'Der Hamster rennt, solange der Eingang HIGH ist, und stoppt bei LOW sofort.',
  ],
  switchedWheel: ['Schaltbares Antriebsrad', 'Dreht sich, sobald ein Signal ankommt.'],
  andGate: ['AND-Gatter', 'Schaltet erst, wenn Signale an zwei verschiedenen Eingängen anliegen.'],
  orGate: ['OR-Gatter', 'Schaltet, wenn einer von bis zu zwei Eingängen ein Signal sendet.'],
  xorGate: ['XOR-Gatter', 'Braucht zwei verbundene Eingänge. Aktiv nur, wenn genau einer HIGH ist.'],
  nandGate: ['NAND-Gatter', 'Braucht zwei verbundene Eingänge. Aktiv, außer wenn beide HIGH sind.'],
  norGate: ['NOR-Gatter', 'Braucht zwei verbundene Eingänge. Aktiv nur, wenn beide LOW sind.'],
  notGate: ['NOT-Gatter', 'Kehrt einen verbundenen Eingang um: an, bis der Eingang angeht, dann aus.'],
  gearTorqueLight: ['Leichtes Antriebszahnrad', 'Angetriebene Achse mit Ziel 3 rad/s und höchstens 8 N m Drehmoment.'],
  gearTorqueHeavy: ['Starkes Antriebszahnrad', 'Angetriebene Achse mit Ziel 3 rad/s und höchstens 240 N m Drehmoment.'],
  pulleyTorqueLight: ['Leichte Antriebsrolle', 'Angetriebene Achse mit Ziel 3 rad/s und höchstens 8 N m Drehmoment.'],
  pulleyTorqueHeavy: ['Starke Antriebsrolle', 'Angetriebene Achse mit Ziel 3 rad/s und höchstens 240 N m Drehmoment.'],
  lightFrictionClutch: [
    'Leichte Rutschkupplung',
    'HIGH kuppelt bis 4 N m je Riemen an der Kupplungswelle. Mehr Last rutscht durch. LOW oder kein Draht löst die Riemen, die Lasten laufen frei aus.',
  ],
  heavyFrictionClutch: [
    'Schwere Rutschkupplung',
    'HIGH kuppelt bis 24 N m je Riemen an der Kupplungswelle. Mehr Last rutscht durch. LOW oder kein Draht löst die Riemen, die Lasten laufen frei aus.',
  ],
} satisfies PartTexts;
