import type en from './en.ts';

export default {
  wallSocket: 'Steckdose',
  powerStrip: 'Steckdosenleiste',
  deskLamp: 'Schreibtischlampe',
  toaster: 'Toaster',
  toastSlice: 'Toastscheibe',
  vacuumCleaner: 'Staubsauger',
  kitchenMixer: 'Küchenmixer',
  electricMotor: 'Elektromotor',
  detail: {
    wallSocket:
      'Liefert Strom, solange die Wippe an ist. Ein bewegter Gegenstand, der die Dose trifft, schaltet die Wippe um.',
    powerStrip: 'Leitet Strom von jedem Eingangskabel an alle angeschlossenen Geräte weiter.',
    deskLamp:
      'Leuchtet aus dem Schirm, solange sie Strom hat und ihr Schalter an ist. Ein Ruck am Seil der Zugschnur schaltet um. Lichtsensoren sehen den Strahl.',
    toaster:
      'Wirft nach 1 Sekunde Strom senkrecht hoch, was oben liegt. Liegt nichts oben, springt einmal die eigene Toastscheibe heraus.',
    toastSlice: 'Eine leichte Scheibe. Der Toaster wirft auch eine eigene aus.',
    vacuumCleaner: 'Zieht mit Strom leichte lose Gegenstände zu seiner Düse.',
    kitchenMixer: 'Dreht mit Strom seine Welle schnell, aber schwach. Verbinde ihn per Riemen mit einer Rolle.',
    electricMotor: 'Dreht mit Strom seinen Riemen langsam und mit viel Kraft.',
  },
  toast: {
    title: 'Toast hoch',
    description: 'Bring den Ziegel auf das hohe Regal. Die Stahlkugel trifft auf dem Weg nach unten die Steckdose.',
    hint: 'Stell den Toaster unter den Ziegel und verbinde die Steckdose mit ihm.',
  },
  slices: {
    title: 'Toast für zwei',
    description: 'Bring beide Toastscheiben in den Korb.',
    hint: 'Ein leerer Toaster wirft seine eigene Scheibe aus. Neige ihn zum Korb und verbinde die Steckdose mit beiden Toastern.',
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
  cord: {
    title: 'Zieh an der Schnur',
    description: 'Die Schreibtischlampe ist aus. Schalte sie ein, damit ihr Licht den Lichtsensor erreicht.',
    hint: 'Verbinde die Steckdose mit der Lampe und häng die Stahlkugel an einem Seil an die Lampe. Ihr Fall reißt an der Schnur.',
  },
} satisfies typeof en;
