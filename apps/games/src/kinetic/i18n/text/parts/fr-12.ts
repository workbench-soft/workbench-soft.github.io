import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  toyRoadster: [
    'Bolide jouet',
    'Un chariot jouet motorisé sur deux roues motrices. Il porte ou pousse les charges jusqu’à l’arrêt de l’atelier.',
  ],
  toyHauler: [
    'Camion jouet',
    'Un chariot jouet motorisé sur deux roues motrices. Il porte ou pousse les charges jusqu’à l’arrêt de l’atelier.',
  ],
  toyReverseCart: [
    'Chariot jouet inversé',
    'Un chariot jouet motorisé sur deux roues motrices. Il porte ou pousse les charges jusqu’à l’arrêt de l’atelier.',
  ],
  sprintWindup: [
    'Sprinteur à remontoir',
    'Le mécanisme à remontoir tourne 1,5 seconde, puis les roues continuent sur leur élan.',
  ],
  touringWindup: [
    'Routière à remontoir',
    'Le mécanisme à remontoir tourne 3,0 secondes, puis les roues continuent sur leur élan.',
  ],
  cargoWindup: [
    'Camion à remontoir',
    'Le mécanisme à remontoir tourne 4,0 secondes, puis les roues continuent sur leur élan.',
  ],
  baitMouse: [
    'Souris jouet',
    'La souris avance vers le fromage jouet à moins de 160 px devant elle. Elle s’arrête quand l’appât sort de sa portée.',
  ],
  scoutMouse: [
    'Souris éclaireuse',
    'La souris avance vers le fromage jouet à moins de 255 px devant elle. Elle s’arrête quand l’appât sort de sa portée.',
  ],
  toyCheese: [
    'Fromage jouet',
    'Appât libre pour les souris jouets. Place-le devant une souris pour qu’elle avance vers lui.',
  ],
  springJumper: [
    'Sauteur à ressort',
    'Ce jouet à ressort saute quand il trouve un appui en dessous. Un temps de recharge sépare chaque saut.',
  ],
  cargoJumper: [
    'Sauteur à ressort lourd',
    'Ce jouet à ressort saute quand il trouve un appui en dessous. Un temps de recharge sépare chaque saut.',
  ],
  slackLiftingBlock: [
    'Palan à mou',
    'Moufle 1:1 avec 48 px de corde lâche. Les charges bougent librement jusqu’à ce que la corde se tende, puis le côté le plus lourd soulève l’autre. La corde tire mais ne pousse pas.',
  ],
  slackRatioLift: [
    'Moufle double à mou',
    'Moufle 2:1 avec 72 px de corde lâche. Les charges bougent librement jusqu’à ce que la corde se tende, puis le côté le plus lourd soulève l’autre. La corde tire mais ne pousse pas.',
  ],
  springCatapult: [
    'Catapulte à ressort',
    'Reste à l’horizontale jusqu’à un signal HIGH de déclenchement. Le ressort lève alors l’extrémité libre avec jusqu’à 60 N m et 9 rad/s, jusqu’à la butée à 63°. Se réarme à la réinitialisation.',
  ],
  longCatapult: [
    'Catapulte à ressort à bras long',
    'Reste à l’horizontale jusqu’à un signal HIGH de déclenchement. Le ressort lève alors l’extrémité libre avec jusqu’à 160 N m et 6 rad/s, jusqu’à la butée à 46°. Se réarme à la réinitialisation.',
  ],
  chainBead: [
    'Perle de chaîne en acier',
    'Relie-la à un ancrage ou à une perle jusqu’à 48 px. Chaque maillon est une vraie perle qui entre en collision : la chaîne se balance, pend et frappe.',
  ],
  heavyChainLink: [
    'Perle de chaîne en fer',
    'Relie-la à un ancrage ou à une perle jusqu’à 48 px. Chaque maillon est une vraie perle qui entre en collision : la chaîne se balance, pend et frappe.',
  ],
} satisfies PartTexts;
