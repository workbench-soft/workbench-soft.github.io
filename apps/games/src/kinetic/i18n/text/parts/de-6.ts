import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  beltClutch: [
    'Signal-Riemenkupplung',
    'Riemen und einen Signaleingang anschließen. HIGH kuppelt die Riemen, LOW löst sie, die Lasten laufen frei aus.',
  ],
  gearDrive: ['Antriebszahnrad', 'Angetriebene Achse. Mit passenden Rotoren verbinden, um Drehmoment zu übertragen.'],
  gearSmall: ['Kleines Zahnrad', 'Freie Achse. Mit einem passenden Rotor verbinden, um Drehung weiterzugeben.'],
  gearLarge: ['Großes Zahnrad', 'Freie Achse. Mit einem passenden Rotor verbinden, um Drehung weiterzugeben.'],
  pulleyDrive: ['Antriebsrolle', 'Angetriebene Achse. Mit passenden Rotoren verbinden, um Drehmoment zu übertragen.'],
  pulleySmall: ['Kleine Riemenrolle', 'Freie Achse. Mit einem passenden Rotor verbinden, um Drehung weiterzugeben.'],
  pulleyLarge: ['Große Riemenrolle', 'Freie Achse. Mit einem passenden Rotor verbinden, um Drehung weiterzugeben.'],
  gearPinion: [
    'Kompaktes Ritzel (32 px)',
    'Freie Achse. Mit einem passenden Rotor verbinden, um Drehung weiterzugeben.',
  ],
  gearGiant: [
    'Großes Untersetzungsrad (128 px)',
    'Freie Achse. Mit einem passenden Rotor verbinden, um Drehung weiterzugeben.',
  ],
  pulleyCompact: [
    'Kompakte Riemenrolle (32 px)',
    'Freie Achse. Mit einem passenden Rotor verbinden, um Drehung weiterzugeben.',
  ],
  pulleyGiant: [
    'Große Untersetzungsrolle (128 px)',
    'Freie Achse. Mit einem passenden Rotor verbinden, um Drehung weiterzugeben.',
  ],
  switchedGear: ['Schaltbares Antriebszahnrad', 'Überträgt Drehmoment nur, solange sein elektrischer Eingang an ist.'],
  switchedPulley: ['Schaltbare Antriebsrolle', 'Treibt einen Riemen nur, solange ihr elektrischer Eingang an ist.'],
  flywheel: [
    'Schwungrad',
    'Ein schwerer freier Rotor speichert Drehschwung. Per Riemen verbunden überbrückt er eine Antriebspause.',
  ],
  ratchetPulley: [
    'Ratschenrolle',
    'Dreht gegen den Uhrzeigersinn. Rückwärtslast bewegt sie höchstens um einen Zahn, dann hält die Sperrklinke.',
  ],
} satisfies PartTexts;
