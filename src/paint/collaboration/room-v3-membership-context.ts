import { SharedRoomFailure } from './room-api';
import type { createRoomV3Api } from './room-v3-api';
import type { V3MembershipStorage } from './room-v3-membership-types';

export type V3MembershipContext = {
  api: ReturnType<typeof createRoomV3Api>;
  storage: V3MembershipStorage;
  assertActive: () => void;
  // The coordinator must hold the exclusive lease for the complete session lifetime.
  claim: (id: string) => Promise<void>;
};
export async function membershipStorage<T>(task: () => Promise<T>): Promise<T> {
  try {
    return await task();
  } catch {
    throw new SharedRoomFailure('storage');
  }
}
