import { CHAIN_EXACT } from './machine-authored-chain-exact.ts';
import { DOWNHILL_EXACT } from './machine-authored-downhill-exact.ts';
import { TOAST_MISSION } from './machine-toast-mission.ts';
import { TWINS_EXACT } from './machine-authored-twins-exact.ts';
import { WALLED3D_BLAST_MISSIONS, WALLED3D_LATE_MISSIONS } from './walled3d/missions.ts';

/** Missions published after the exact-route copies. A new mission appends here, so no earlier ID moves. */
export const LATE_MISSIONS = [
  DOWNHILL_EXACT,
  ...CHAIN_EXACT,
  ...WALLED3D_LATE_MISSIONS,
  TWINS_EXACT,
  ...WALLED3D_BLAST_MISSIONS,
  TOAST_MISSION,
];
