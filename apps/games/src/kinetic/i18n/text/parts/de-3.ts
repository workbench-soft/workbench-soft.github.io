import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  pneumaticPiston: [
    'Pneumatikkolben',
    'Luftdruck schiebt einen 10-cm²-Kolben entlang seiner rechten Achse aus, bis 150 px. Entlüftet zieht ihn eine Feder zurück.',
  ],
  pneumaticLift: [
    'Breiter Pneumatikkolben',
    'Ein 20-cm²-Kolben mit 120 px Hub und doppelter Kraft. Nach oben drehen, um eine Last zu heben.',
  ],
  manualButton: [
    'Impulstaster',
    'Während Lauf oder Pause drücken: sendet einen Impuls von sechs Ticks und geht dann von selbst auf LOW. Erneutes Drücken startet den Impuls neu.',
  ],
  offsetLever: ['Versetzter Hebel', 'Ein langer rechter Arm fällt durch die Schwerkraft um eine linke Achse.'],
  reverseOffsetLever: ['Umgekehrter versetzter Hebel', 'Ein langer linker Arm fällt um eine rechte Achse.'],
  limitedHinge: ['Begrenztes Scharnier', 'Ein Arm am Scharnier mit engem mechanischem Schwenkbereich.'],
  rigidMount: [
    'Starre Halterung',
    'Befestigt eine lose Last an dieser Halterung in ihrer aktuellen Lage und ihrem Winkel.',
  ],
  rigidLift: [
    'Starre Hebehalterung',
    'Schweiße eine lose Last an die angetriebene Halterung, um sie ohne Verrutschen zu heben.',
  ],
  rackRail: ['Zahnstangenschlitten', 'Ein Ritzel neben der Zahnstange wandelt Drehung in 120 Pixel begrenzten Weg um.'],
  slideCarriage: [
    'Freier Schlitten',
    'Gleitet entlang seiner rechten Achse durch Schwerkraft oder äußere Kräfte und dreht sich nicht.',
  ],
  linearPusher: [
    'Linearschieber',
    'Schiebt entlang seiner rechten Achse bis 150 Pixel weit, mit begrenzter Motorkraft.',
  ],
  liftingCarriage: ['Schwerer Hubschlitten', 'Ein langsamerer, stärkerer Linearantrieb. Zum Heben nach oben drehen.'],
  reversibleWinch: [
    'Umkehrbare Seilwinde',
    'Ein Signal anschließen: HIGH wickelt auf, LOW gibt nach, ohne Draht hält die Trommel. Bis 180 px zusätzliches Seil, höchstens 480 px.',
  ],
  lightWinch: ['Schnelle Seilwinde', 'Wickelt ein Seil mit bis zu 100 px/s auf und zieht mit höchstens 45 N.'],
  heavyWinch: ['Schwere Seilwinde', 'Wickelt ein Seil mit bis zu 50 px/s auf und zieht mit höchstens 160 N.'],
  liftingBlock: [
    'Gegengewicht-Flaschenzug',
    'Zwei lose Lasten unter seine zwei Anschlüsse hängen. Die schwerere hebt die leichtere im Verhältnis 1:1.',
  ],
  softSpring: [
    'Weicher Federanker',
    'Mit einer losen Last verbinden. Die Ruhelänge gilt ab dem Verbinden, Frequenz und Dämpfung steuern Stauchen und Dehnen.',
  ],
  stiffSpring: [
    'Harter Federanker',
    'Mit einer losen Last verbinden. Die Ruhelänge gilt ab dem Verbinden, Frequenz und Dämpfung steuern Stauchen und Dehnen.',
  ],
  dampedSpring: [
    'Gedämpfter Federanker',
    'Mit einer losen Last verbinden. Die Ruhelänge gilt ab dem Verbinden, Frequenz und Dämpfung steuern Stauchen und Dehnen.',
  ],
  pressureSwitch: [
    'Druckschalter · 2 kg',
    'Feste Druckplatte. HIGH, solange berührende Körper zusammen mindestens 2 kg wiegen.',
  ],
} satisfies PartTexts;
