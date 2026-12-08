import type { V3SessionOptions } from './room-v3-session-types';
import type { V3MembershipStorage } from './room-v3-membership-types';

export type V3CoordinatorSettings = Pick<
  V3SessionOptions,
  'origin' | 'fetch' | 'websocket' | 'scheduler' | 'journalName' | 'assetDatabase'
> & {
  // Explicit client-side rollout gate; the Worker has its own independent reservation gate.
  createRooms?: boolean;
  // Separate opt-in for the experimental version-management commands.
  enableGenerations?: true;
  storage?: V3MembershipStorage;
};
