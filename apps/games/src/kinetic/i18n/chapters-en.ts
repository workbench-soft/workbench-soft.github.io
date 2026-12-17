import type { ChapterLines } from './chapter-lines.ts';

/** The campaign reads the English chapters, so they load without the other languages. */
export const englishChapters = [
  ['Gravity School', 'Guide falling objects with limited materials.'],
  ['Bounce Lab', 'Shape rebounds, direction and soft landings.'],
  ['Balance & Motion', 'Work with pivots, weights and guided motion.'],
  ['Animal Workshop', 'Turn a hamster wheel into a useful machine.'],
  ['Power & Transport', 'Move and select materials with belts and fields.'],
  ['Ropes & Gears', 'Transmit power and trade speed for force.'],
  ['Sensors & Timing', 'Control when and how long a machine runs.'],
  ['Logic Factory', 'Combine signals into precise permissions.'],
  ['Hybrid Machines', 'Connect physical actions to electrical decisions.'],
  ['Master Inventor', 'Build and debug complete causal chains.'],
  ['Tunnels & Niches', 'Route the ball through pipes, slots and gates.'],
  ['Into the Depth', 'Turn and tilt ramps to roll the ball through space.'],
  ['Workshop Classics', 'Build long chains of fire, light, steam and toys.'],
] as const satisfies ChapterLines;
