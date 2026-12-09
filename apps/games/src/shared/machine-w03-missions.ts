import { SLACK_HOIST_MISSIONS } from './machine-slack-hoist-missions.ts';
import { CATAPULT_MISSIONS } from './machine-catapult-missions.ts';

// W03 lessons published before the W04 family missions; order is identity.
export const W03_MECHANISM_MISSIONS = [...SLACK_HOIST_MISSIONS, ...CATAPULT_MISSIONS];
