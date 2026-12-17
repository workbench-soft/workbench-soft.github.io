import type { generateV2 as Generate } from './machine-v2-generator.ts';

// LOAD4: the browser build points machine-levels.ts here (scripts/kinetic-mission-data.ts),
// and src/kinetic/mission-data.ts hands over the generator with the mission data.
let generate: typeof Generate | undefined;

export const setV2Generator = (next: typeof Generate) => {
  generate = next;
};

export const generateV2: typeof Generate = (...args) => {
  if (!generate) throw new Error('kinetic-v2-generator-not-loaded');
  return generate(...args);
};
