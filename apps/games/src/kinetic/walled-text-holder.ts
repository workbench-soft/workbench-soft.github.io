import type { walledCopy as Lookup } from './walled-copy.ts';

// LOAD4: the browser build points the mission panels here (scripts/kinetic-mission-data.ts),
// and src/kinetic/mission-data.ts hands over the mission texts with the mission data.
let lookup: typeof Lookup | undefined;

export const setWalledCopy = (next: typeof Lookup) => {
  lookup = next;
};

export const walledCopy: typeof Lookup = (...args) => lookup?.(...args);
