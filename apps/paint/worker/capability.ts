// Server-only policy reconciled from workbench-soft/workbench-soft.github.io#527.
// The Durable Object owns persistence/revocation; these primitives never persist raw tokens.
import { hash, roomPattern, token, tokenPattern } from './bytes';
export type RoomRole = 'owner' | 'editor' | 'viewer';
export type RoomAction = 'read' | 'write' | 'readAsset' | 'uploadAsset' | 'manage' | 'redeem';
type Scope = { kind: 'member'; role: RoomRole } | { kind: 'invite'; role: Exclude<RoomRole, 'owner'> };
export type CapabilityRecord = Scope & { room: string; hash: string; expiresAt: number };

function validToken(value: unknown): value is string {
  return typeof value === 'string' && tokenPattern.test(value);
}
function validTime(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}
export function isCapabilityRecord(value: unknown): value is CapabilityRecord {
  if (!value || typeof value !== 'object') return false;
  const record = value as CapabilityRecord;
  const role = record.role;
  return (
    typeof record.room === 'string' &&
    roomPattern.test(record.room) &&
    validToken(record.hash) &&
    validTime(record.expiresAt) &&
    ((record.kind === 'member' && (role === 'owner' || role === 'editor' || role === 'viewer')) ||
      (record.kind === 'invite' && (role === 'editor' || role === 'viewer')))
  );
}
export async function issueCapability(room: string, scope: Scope, expiresAt: number, now: number) {
  const raw = token();
  const record = { ...scope, room, hash: await hash(raw), expiresAt };
  if (!validTime(now) || !isCapabilityRecord(record) || expiresAt <= now)
    throw new TypeError('Invalid Paint capability scope or expiry.');
  return { token: raw, record };
}
export async function authorizeCapability(
  record: unknown,
  raw: unknown,
  room: string,
  action: RoomAction,
  now: number,
): Promise<boolean> {
  if (!isCapabilityRecord(record) || !validToken(raw) || !validTime(now)) return false;
  if (record.room !== room || record.expiresAt <= now || record.hash !== (await hash(raw))) return false;
  if (record.kind === 'invite') return action === 'redeem';
  switch (action) {
    case 'read':
    case 'readAsset':
      return true;
    case 'write':
    case 'uploadAsset':
      return record.role !== 'viewer';
    case 'manage':
      return record.role === 'owner';
    default:
      return false;
  }
}
