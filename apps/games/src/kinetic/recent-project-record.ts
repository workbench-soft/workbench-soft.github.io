import { isLevel } from '../shared/machine-levels.ts';
import { validRoom } from './room-resume.ts';

export const RECENT_LIMIT = 32;
export type RecentProject = {
  schemaVersion: 1;
  room: string;
  rev: number;
  level: number;
  won: boolean;
  lastSeen: number;
};

export function decodeRecent(value: unknown): RecentProject {
  if (!value || typeof value !== 'object') throw new Error('Invalid recent project');
  const p = value as RecentProject;
  if (
    p.schemaVersion !== 1 ||
    typeof p.room !== 'string' ||
    !validRoom(p.room) ||
    !Number.isSafeInteger(p.rev) ||
    p.rev < 0 ||
    !isLevel(p.level) ||
    typeof p.won !== 'boolean' ||
    !Number.isSafeInteger(p.lastSeen) ||
    p.lastSeen < 0
  ) {
    throw new Error('Invalid recent project');
  }
  const { room, rev, level, won, lastSeen } = p;
  return { schemaVersion: 1, room, rev, level, won, lastSeen };
}

export function orderedRecent(projects: RecentProject[]) {
  return [...projects].sort((a, b) => b.lastSeen - a.lastSeen || a.room.localeCompare(b.room));
}
