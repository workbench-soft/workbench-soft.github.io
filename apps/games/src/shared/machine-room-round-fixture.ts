import { seed } from './machine.ts';
import { levelBlueprint } from './machine-levels.ts';
import type { RoomRecord } from './machine-room-record.ts';
import type { RoundClock } from './machine-room-round-migrate.ts';

export function testClock(start = 1_000): RoundClock & { ids: number } {
  let time = start;
  const clock = { ids: 0, newId: () => `id-${++clock.ids}`, now: () => (time += 10) };
  return clock;
}

export const room = (level: number, won = false): RoomRecord => ({
  schemaVersion: 1,
  design: level === -1 ? seed() : levelBlueprint(level),
  rev: 4,
  level,
  won,
});
