import { missionProgressCompatibility, type MissionProgressCompatibility } from './machine-mission-progress.ts';
import type { RoomRound } from './machine-room-round.ts';

// A round keeps the mission and solver revision it started under. After an
// engine or mission update its result stays earned but becomes historical:
// it is never replayed with an old engine or compared with current scores.
export async function roundCompatibility(round: RoomRound): Promise<MissionProgressCompatibility> {
  if (round.level.identity === null) return round.level.id === -1 ? 'current' : 'invalid';
  return missionProgressCompatibility(round.level.id, round.level.identity);
}

// Only a current round result may count as verification of today's mission.
export async function currentRoundResult(round: RoomRound) {
  return round.result && (await roundCompatibility(round)) === 'current' ? round.result : null;
}
