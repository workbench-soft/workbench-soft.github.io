import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  toyRoadster: [
    'Spielzeug-Roadster',
    'Ein Spielzeugwagen mit zwei angetriebenen Rädern. Er trägt oder schiebt Lasten, bis die Werkstatt stoppt.',
  ],
  toyHauler: [
    'Spielzeug-Laster',
    'Ein Spielzeugwagen mit zwei angetriebenen Rädern. Er trägt oder schiebt Lasten, bis die Werkstatt stoppt.',
  ],
  toyReverseCart: [
    'Rückwärts-Spielzeugwagen',
    'Ein Spielzeugwagen mit zwei angetriebenen Rädern. Er trägt oder schiebt Lasten, bis die Werkstatt stoppt.',
  ],
  sprintWindup: ['Aufzieh-Sprinter', 'Das Uhrwerk läuft 1.5 Sekunden, dann rollen die Räder aus.'],
  touringWindup: ['Aufzieh-Tourer', 'Das Uhrwerk läuft 3.0 Sekunden, dann rollen die Räder aus.'],
  cargoWindup: ['Aufzieh-Laster', 'Das Uhrwerk läuft 4.0 Sekunden, dann rollen die Räder aus.'],
  baitMouse: [
    'Spielzeugmaus',
    'Die Maus fährt zu Spielzeugkäse bis 160 px vor ihr. Sie hält an, wenn der Köder außer Reichweite ist.',
  ],
  scoutMouse: [
    'Späher-Maus',
    'Die Maus fährt zu Spielzeugkäse bis 255 px vor ihr. Sie hält an, wenn der Köder außer Reichweite ist.',
  ],
  toyCheese: ['Spielzeugkäse', 'Loser Köder für Spielzeugmäuse. Vor eine Maus legen, damit sie darauf zufährt.'],
  springJumper: [
    'Federhüpfer',
    'Dieses Federspielzeug hüpft, wenn es Halt unter sich findet. Zwischen den Sprüngen liegt eine Pause.',
  ],
  cargoJumper: [
    'Schwerer Federhüpfer',
    'Dieses Federspielzeug hüpft, wenn es Halt unter sich findet. Zwischen den Sprüngen liegt eine Pause.',
  ],
  slackLiftingBlock: [
    'Hebeblock mit Durchhang',
    '1:1-Block mit 48 px losem Seil. Lasten bewegen sich frei, bis das Seil straff ist, dann hebt die schwerere Seite die andere. Das Seil zieht, drückt aber nicht.',
  ],
  slackRatioLift: [
    'Zweisträngiger Block mit Durchhang',
    '2:1-Block mit 72 px losem Seil. Lasten bewegen sich frei, bis das Seil straff ist, dann hebt die schwerere Seite die andere. Das Seil zieht, drückt aber nicht.',
  ],
  springCatapult: [
    'Federkatapult',
    'Bleibt waagerecht bis zu einem HIGH-Auslösesignal. Dann schwingt die Feder das freie Ende mit bis zu 60 N m und bis zu 9 rad/s hoch bis zum Anschlag bei 63°. Spannt beim Reset.',
  ],
  longCatapult: [
    'Federkatapult mit langem Arm',
    'Bleibt waagerecht bis zu einem HIGH-Auslösesignal. Dann schwingt die Feder das freie Ende mit bis zu 160 N m und bis zu 6 rad/s hoch bis zum Anschlag bei 46°. Spannt beim Reset.',
  ],
  chainBead: [
    'Stahl-Kettenperle',
    'Mit einem Anker oder einer anderen Perle bis 48 px entfernt verbinden. Jedes Glied ist eine echte Perle mit Kollision, also schwingt, hängt und schlägt die Kette.',
  ],
  heavyChainLink: [
    'Eisen-Kettenperle',
    'Mit einem Anker oder einer anderen Perle bis 48 px entfernt verbinden. Jedes Glied ist eine echte Perle mit Kollision, also schwingt, hängt und schlägt die Kette.',
  ],
} satisfies PartTexts;
