import type en from './en.ts';

export default {
  runnerWheel: 'Eichhörnchen-Laufrad',
  bumpRunner: 'Mausmotor mit Stoßstart',
  drumTreadmill: 'Lauftrommel',
  windmill: 'Windrad',
  handCrank: 'Handkurbel',
  beltGenerator: 'Riemengenerator',
  beltFan: 'Riemengetriebener Ventilator',
  detail: {
    runnerWheel: 'Eichhörnchen Tina rennt ohne Pause und dreht den Riemen. Über 12 N m rutscht der Riemen.',
    bumpRunner: 'Ein Stoß weckt die Maus. Sie dreht den Riemen 4 Sekunden lang und ruht bis zum nächsten Stoß.',
    drumTreadmill:
      'Ein Spielzeug oder Tier rennt oben und dreht die Trommel durch Reibung. Ihr Riemen dreht die nächste Rolle.',
    windmill:
      'Luft von einem laufenden Ventilator oder Blasebalg dreht die Flügel. Der Riemen gibt die Drehung weiter.',
    handCrank:
      'Lege den Kurbelhebel um, dann dreht sie den Riemen. Zurück, und sie stoppt. Der Hebel sendet auch HIGH.',
    beltGenerator:
      'Sendet HIGH, solange der Riemen ihn schneller als 1,2 rad/s dreht. Die Spule bremst die Welle etwas.',
    beltFan: 'Bläst in Pfeilrichtung. Je schneller der Riemen ihn dreht, desto stärker die Luft, bis 3 rad/s.',
  },
  wheel: {
    title: 'Eichhörnchenkraft',
    description: 'Blase die Korkkugel vom Regal in die Ecke. Tina rennt schon in ihrem Rad.',
    hint: 'Stell den Riemenventilator zwischen Rad und Kugel, Pfeil nach rechts, und verbinde ihn per Riemen mit dem Rad.',
  },
  wind: {
    title: 'Windstaffel',
    description: 'Das Gebläse steht zu weit von der Korkkugel weg. Gib seinen Wind über einen Riemen weiter.',
    hint: 'Stell das Windrad in den Luftstrom und verbinde es per Riemen mit dem Ventilator neben der Kugel.',
  },
  bump: {
    title: 'Mausalarm',
    description: 'Die fallende Kugel muss das Förderband starten, das die Korkkugel in die Ecke bringt.',
    hint: 'Stell den Mausmotor unter die fallende Kugel, verbinde ihn per Riemen mit dem Generator und den Generator per Draht mit dem Band.',
  },
  drum: {
    title: 'Spielzeug auf der Trommel',
    description: 'Das Spielzeugauto rennt nur auf der Stelle. Mach aus seinem Lauf Wind für die Korkkugel.',
    hint: 'Stell die Lauftrommel unter das Auto und verbinde die Trommel per Riemen mit dem Ventilator neben der Kugel.',
  },
  crank: {
    title: 'Kurbeln',
    description: 'Blase die Korkkugel von Hand in die Ecke.',
    hint: 'Stell die Handkurbel auf, verbinde sie per Riemen mit dem Ventilator und lege den Hebel um.',
  },
} satisfies typeof en;
