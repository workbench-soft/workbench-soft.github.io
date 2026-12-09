import { mission, part, source, deliver } from './machine-puzzle-builder.ts';

export const FIELD_VARIANT_MISSIONS = [
  mission(
    'Precision air jet workshop',
    'Guide the falling brass ball sideways with the narrow jet.',
    'Put the jet to the left of the ball. Aim it directly at the ball.',
    [source(410, 130)],
    [deliver('challenge-ball', 510, 175, 'precisionJet')],
    { precisionJet: 1 },
    [part('solution-jet', 'precisionJet', 283, 130)],
  ),
  mission(
    'Gentle blower workshop',
    'Nudge the light cork ball toward the receiver using the short, broad airflow.',
    'Place the blower close to the jumping-off point.',
    [part('challenge-cork', 'cork', 410, 130)],
    [deliver('challenge-cork', 458, 145, 'gentleFan')],
    { gentleFan: 1 },
    [part('solution-fan', 'gentleFan', 342, 130)],
  ),
  mission(
    'Mixed-metal repeller workshop',
    'Repel the steel bearing and iron weight into separate receivers.',
    'Place the repeller between the two falling loads.',
    [part('challenge-steel', 'steel', 385, 125), part('challenge-iron', 'weight', 535, 125)],
    [
      deliver('challenge-steel', 316, 175, 'mixedMetalRepeller'),
      deliver('challenge-iron', 593, 189, 'mixedMetalRepeller'),
    ],
    { mixedMetalRepeller: 1 },
    [part('solution-repeller', 'mixedMetalRepeller', 460, 155)],
  ),
];
FIELD_VARIANT_MISSIONS[2].level.completion = 'accumulate';
