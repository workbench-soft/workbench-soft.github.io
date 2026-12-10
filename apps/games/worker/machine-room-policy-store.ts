import {
  defaultPolicy,
  isRoomPolicy,
  policyView,
  type PolicyCommand,
  type PolicyResult,
  type RoomPolicy,
} from '../src/shared/machine-room-policy.ts';
import type { RoomRole } from '../src/shared/machine-participant.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export const POLICY_KEY = 'room-policy-v1';

/**
 * The owner's room policy and the room's mode and round. A legacy room has no
 * key and reads as free co-op; nothing is written until the owner changes it,
 * so ordinary rooms spend no extra storage rows.
 */
export class RoomPolicyStore {
  private value: RoomPolicy = defaultPolicy();

  get current(): RoomPolicy {
    return this.value;
  }

  view(): RoomPolicy {
    return policyView(this.value);
  }

  async load(storage: RoomStorage) {
    const stored = (await storage.get([POLICY_KEY])).get(POLICY_KEY);
    if (stored === undefined) return;
    if (!isRoomPolicy(stored)) throw new Error('kinetic-room-policy-invalid');
    this.value = stored;
  }

  /** Writes a whole policy, for mode transitions owned by later round modules. */
  async replace(storage: RoomStorage, next: RoomPolicy) {
    if (!isRoomPolicy(next) || next.rev <= this.value.rev) throw new Error('kinetic-room-policy-stale');
    await storage.put({ [POLICY_KEY]: next });
    this.value = next;
  }

  async apply(storage: RoomStorage, command: PolicyCommand, role: RoomRole | undefined): Promise<PolicyResult> {
    const { commandId } = command;
    const policyRev = this.value.rev;
    if (this.value.lastCommandId === commandId && command.expectedPolicyRev + 1 === policyRev)
      return { t: 'policy-ack', commandId, policyRev };
    if (role !== 'owner') return { t: 'policy-reject', commandId, policyRev, reason: 'forbidden' };
    if (command.expectedPolicyRev !== policyRev)
      return { t: 'policy-reject', commandId, policyRev, reason: 'conflict' };
    const next: RoomPolicy = { ...this.value, ...command.patch, rev: policyRev + 1, lastCommandId: commandId };
    await this.replace(storage, next);
    return { t: 'policy-ack', commandId, policyRev: next.rev };
  }
}
