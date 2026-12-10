import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { RoomRound } from '../src/shared/machine-room-round.ts';
import { roundClock, roundFromRoom, type RoundClock } from '../src/shared/machine-room-round-migrate.ts';
import { decodeRoomRound } from '../src/shared/machine-room-round-schema.ts';
import { advanceRound, type RoundEvent } from '../src/shared/machine-room-round-transition.ts';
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
    const stored = (await storage.get([ROUND_KEY])).get(ROUND_KEY);
    const decoded = stored === undefined ? undefined : decodeRoomRound(stored);
    if (decoded && decoded.level.id === record.level) {
      this.value = decoded;
      return;
    }
    try {
      // A rollback build changed the level without the round: keep the room ID.
      const next = decoded
        ? await roundFromRoom(record, this.clock, decoded.roomId, decoded.round + 1)
        : await roundFromRoom(record, this.clock);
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
