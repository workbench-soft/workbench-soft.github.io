import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import { ROUND_MODE, type RoomRound } from '../src/shared/machine-room-round.ts';
import { roundClock, roundFromRoom, type RoundClock } from '../src/shared/machine-room-round-migrate.ts';
import { decodeRoomRound, storedRoundMode } from '../src/shared/machine-room-round-schema.ts';
import { advanceRound, type RoundEvent } from '../src/shared/machine-room-round-transition.ts';
import { isRoomPolicy, LEGACY_ROUND } from '../src/shared/machine-room-policy.ts';
import { POLICY_KEY } from './machine-room-policy-store.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export const ROUND_KEY = 'room-round-v1';
export const ROUND_BACKUP_KEY = 'room-round-invalid-backup';

export type RoundPlan = { round?: RoomRound; writes: Record<string, unknown> };

// The round record is additive metadata. A failure to derive it must never
// block loading or committing the room itself, so it degrades to no round.
export class RoomRounds {
  private value?: RoomRound;
  constructor(private readonly clock: RoundClock = roundClock) {}

  get current(): RoomRound | undefined {
    return this.value;
  }

  async load(storage: RoomStorage, record: RoomRecord) {
    const entries = await storage.get([ROUND_KEY, POLICY_KEY]);
    const stored = entries.get(ROUND_KEY);
    // The W09 room policy owns the round ID; a room without one has the legacy round.
    const policy = entries.get(POLICY_KEY);
    const roundId = isRoomPolicy(policy) ? policy.roundId : LEGACY_ROUND;
    const decoded = stored === undefined ? undefined : decodeRoomRound(stored);
    const mode = storedRoundMode(stored);
    if (!decoded && typeof mode === 'string' && mode !== ROUND_MODE) {
      // A round in a mode this build lacks came from a newer build: leave it as stored.
      console.error('kinetic-round-record-newer');
      this.value = undefined;
      return;
    }
    if (decoded && decoded.level.id === record.level) {
      // A free round follows the policy round ID, so the room has one round ID.
      const adopt = decoded.roundId !== roundId;
      if (adopt) await storage.put({ [ROUND_KEY]: { ...decoded, roundId } });
      this.value = adopt ? { ...decoded, roundId } : decoded;
      return;
    }
    try {
      // A rollback build changed the level without the round: keep the room ID.
      const next = decoded
        ? await roundFromRoom(record, this.clock, decoded.roomId, decoded.sequence + 1, decoded.roundId)
        : await roundFromRoom(record, this.clock, undefined, 1, roundId);
      const backup = stored !== undefined && !decoded ? { [ROUND_BACKUP_KEY]: stored } : {};
      await storage.put({ [ROUND_KEY]: next, ...backup });
      this.value = next;
    } catch (error) {
      console.error('kinetic-round-record-unavailable', error);
      this.value = undefined;
    }
  }

  // Writes only when the round changed, so plain edits cost no extra row.
  async prepare(event: RoundEvent): Promise<RoundPlan> {
    const current = this.value;
    if (!current) return { writes: {} };
    try {
      const round = await advanceRound(current, event, this.clock);
      return round === current ? { writes: {} } : { round, writes: { [ROUND_KEY]: round } };
    } catch (error) {
      console.error('kinetic-round-transition-unavailable', error);
      return { writes: {} };
    }
  }

  committed(plan: RoundPlan) {
    if (plan.round) this.value = plan.round;
  }
}
