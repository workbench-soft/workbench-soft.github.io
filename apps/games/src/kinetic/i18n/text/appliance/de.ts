import type en from './en.ts';

export default {
  wallSocket: 'Steckdose',
  powerStrip: 'Steckdosenleiste',
  deskLamp: 'Schreibtischlampe',
  toaster: 'Toaster',
  vacuumCleaner: 'Staubsauger',
  kitchenMixer: 'Küchenmixer',
  electricMotor: 'Elektromotor',
  detail: {
    wallSocket:
      'Liefert Strom, solange die Wippe an ist. Ein bewegter Gegenstand, der die Dose trifft, schaltet die Wippe um.',
    powerStrip: 'Leitet Strom von jedem Eingangskabel an alle angeschlossenen Geräte weiter.',
    deskLamp: 'Leuchtet, solange sie Strom hat. Lichtsensoren sehen sie.',
    toaster: 'Wirft nach 1 Sekunde Strom senkrecht hoch, was oben liegt.',
    vacuumCleaner: 'Zieht mit Strom leichte lose Gegenstände zu seiner Düse.',
    kitchenMixer: 'Dreht mit Strom seine Welle schnell, aber schwach. Verbinde ihn per Riemen mit einer Rolle.',
    electricMotor: 'Dreht mit Strom seinen Riemen langsam und mit viel Kraft.',
  },
  toast: {
    title: 'Toast hoch',
    description: 'Bring den Ziegel auf das hohe Regal. Die Stahlkugel trifft auf dem Weg nach unten die Steckdose.',
    hint: 'Stell den Toaster unter den Ziegel und verbinde die Steckdose mit ihm.',
  },
  sweep: {
    title: 'Sauber gefegt',
    description:
      'Eine Steckdose muss Staubsauger und Mixer-Lüfter zugleich speisen. Bring die Korkkugel zum Staubsauger.',
    hint: 'Setz die Steckdosenleiste, verbinde die Steckdose mit ihr und sie mit Staubsauger und Mixer.',
  },
  plant: {
    title: 'Eichhörnchen-Kraftwerk',
    description: 'Tina dreht den Generator. Blas mit seinem Strom die Korkkugel vom Regal in die Ecke.',
    hint: 'Setz den Elektromotor, verbinde ihn per Riemen mit dem Lüfter und per Kabel mit der Leiste.',
  },
} satisfies typeof en;
