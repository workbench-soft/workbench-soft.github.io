import type en from './en.ts';

export default {
  laser: 'Laser',
  flashlight: 'Taschenlampe',
  sunWindow: 'Sonnenfenster',
  mirror: 'Spiegel',
  prism: 'Prisma',
  lightSensor: 'Lichtsensor',
  solarPanel: 'Solarmodul',
  magnifier: 'Lupe',
  detail: {
    laser: 'Sendet einen geraden Strahl, solange er Strom hat.',
    flashlight:
      'Leuchtet mit drei Strahlen im Kegel. Ein bewegter Gegenstand auf dem Knopf schaltet sie dauerhaft ein.',
    sunWindow: 'Sonnenlicht fällt in drei parallelen Strahlen aus dem Fenster.',
    mirror: 'Wirft einen Strahl von beiden Seiten zurück.',
    prism: 'Teilt jeden Strahl in zwei, die {split} rad vom alten Weg abweichen.',
    lightSensor: 'Sendet ein Signal, solange ein Strahl ihn trifft.',
    solarPanel: 'Versorgt verkabelte Geräte mit Strom, solange ein Strahl es trifft.',
    magnifier:
      'Bündelt Strahlen in einem Brennpunkt {focal} px entfernt. Ein brennbares Teil dort fängt nach {seconds} s Feuer.',
  },
  mirrorTrick: {
    title: 'Spiegeltrick',
    description: 'Bring den Sensor hinter der Wand zum Leuchten. Die Steckdose ist schon an.',
    hint: 'Setze den Laser, verkable ihn mit der Steckdose und richte den Spiegel auf den Sensor.',
  },
  burningGlass: {
    title: 'Brennglas',
    description: 'Zünde die Zündschnur mit Sonnenlicht an.',
    hint: 'Halte die Lupe so über die Schnur, dass der Brennpunkt auf ihr liegt.',
  },
  torchButton: {
    title: 'Lampenknopf',
    description: 'Die Kugel schaltet die Taschenlampe ein. Nutze ihr Licht.',
    hint: 'Setze den Lichtsensor dorthin, wo die Strahlen der Lampe landen.',
  },
  solarRelay: {
    title: 'Sonnenstaffel',
    description: 'Puste die Korkkugel vom Regal. Die fallende Kugel schaltet die Steckdose des Lasers ein.',
    hint: 'Stell das Solarmodul in einen Prismenstrahl und verkable es mit dem Motor.',
  },
} satisfies typeof en;
