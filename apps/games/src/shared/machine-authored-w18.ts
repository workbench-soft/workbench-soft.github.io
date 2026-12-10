import { CHAIN_MISSIONS } from './machine-chain-missions.ts';
import { COMBINED_DEVICE_MISSIONS } from './machine-combined-device-missions.ts';
import { RUNNER_MISSIONS } from './machine-runner-missions.ts';

// The tail of AUTHORED. Append only: a mission's position is its persisted negative ID.
export const W18_MISSIONS = [...CHAIN_MISSIONS, ...COMBINED_DEVICE_MISSIONS, ...RUNNER_MISSIONS] as const;
