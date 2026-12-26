import type { seededLevel as Build } from './machine-seeded-level.ts';

// LOAD4: the browser build points machine-levels.ts here (scripts/kinetic-mission-data.ts),
// and src/kinetic/mission-data.ts hands over the generators with the mission data.
let build: typeof Build | undefined;

export const setSeededLevels = (next: typeof Build) => {
  build = next;
};

export const seededLevel: typeof Build = (id) => {
  if (!build) throw new Error('kinetic-seeded-levels-not-loaded');
  return build(id);
};
