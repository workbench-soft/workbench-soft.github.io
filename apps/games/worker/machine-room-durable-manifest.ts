import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import { MEMBER_RECEIPTS_KEY, RECEIPTS_KEY } from './machine-edit-receipts.ts';
import { HISTORY_KEY } from './machine-history-record.ts';
import { PARTICIPATION_KEY } from './machine-participation.ts';
import { CAMPAIGN_KEY } from './machine-room-campaign.ts';
import { MEMBERS_KEY } from './machine-room-members.ts';
import { POLICY_KEY } from './machine-room-policy-store.ts';
import { ROUND_KEY } from './machine-room-rounds.ts';
import { MODE_KEY } from '../src/shared/machine-mode-types.ts';
import { RUN_CONTROLS_KEY } from './machine-run-control-record.ts';

import { ROOM_KEY } from './machine-room-storage.ts';

export { ROOM_KEY };

// Where each PRG01 field of 10-persistent-progress lives in Durable Object
// storage. A field without a key names the package that still owes it.
export const PRG01_FIELDS = {
  schemaVersion: [ROOM_KEY, ROUND_KEY],
  roomId: [ROUND_KEY],
  revision: [ROOM_KEY],
  mode: [MODE_KEY],
  roundId: [POLICY_KEY, ROUND_KEY],
  level: [ROOM_KEY, ROUND_KEY],
  levelVersion: [ROUND_KEY],
  seed: [ROUND_KEY],
  startingBlueprint: [ROUND_KEY],
  currentDesign: [ROOM_KEY],
  inventory: [ROUND_KEY],
  campaignLedger: [CAMPAIGN_KEY],
  attempts: [ROUND_KEY],
  validatedResult: [ROUND_KEY],
  milestones: [ROUND_KEY],
  roster: [MEMBERS_KEY],
  accessRoles: [MEMBERS_KEY, POLICY_KEY],
  specializations: [MODE_KEY],
  activeTurn: [MODE_KEY],
  timerPolicy: [ROUND_KEY],
  roundStatus: [ROUND_KEY],
  participation: [PARTICIPATION_KEY],
  runId: [CHECKPOINT_KEY, RUN_CONTROLS_KEY],
  simulationPhase: [CHECKPOINT_KEY],
  tick: [CHECKPOINT_KEY],
  activeBudget: [CHECKPOINT_KEY],
  checkpointVersion: [CHECKPOINT_KEY],
  physicsState: [CHECKPOINT_KEY],
  signalState: [CHECKPOINT_KEY],
  journal: [HISTORY_KEY],
  editReceipts: [RECEIPTS_KEY, MEMBER_RECEIPTS_KEY],
  runReceipts: [RUN_CONTROLS_KEY],
  competitorSummary: [MODE_KEY],
  // Each competitor world has its own key beside the mode record.
  competitorWorlds: [MODE_KEY],
} as const satisfies Record<string, readonly string[] | string>;

export type Prg01Field = keyof typeof PRG01_FIELDS;

// Every key a room commit may write. The mode store writes `kinetic-mode-v1` on its own; inventory is part of the level rules,
// whose mission revision the round record carries.
export const ROOM_DURABLE_KEYS = [
  ...new Set(
    Object.values(PRG01_FIELDS).flatMap((keys) =>
      typeof keys === 'string' ? [] : keys.filter((key) => key !== MODE_KEY),
    ),
  ),
];

export function pendingPrg01Fields(): Prg01Field[] {
  return (Object.keys(PRG01_FIELDS) as Prg01Field[]).filter((field) => typeof PRG01_FIELDS[field] === 'string');
}
