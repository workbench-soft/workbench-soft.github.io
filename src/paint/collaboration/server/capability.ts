// Server-only authorization primitives. Persist records, never the returned raw token.
export type RoomRole = 'owner' | 'editor' | 'viewer';
export type RoomAction = 'read' | 'write' | 'readAsset' | 'uploadAsset' | 'manage' | 'redeem';
type Scope = { kind: 'member'; role: RoomRole } | { kind: 'invite'; role: Exclude<RoomRole, 'owner'> };
export type CapabilityRecord = Scope & { room: string; hash: string; expiresAt: number };

const tokenPattern = /^[a-f0-9]{64}$/;
const roomPattern = /^[a-f0-9]{32}$/;

function hex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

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

async function hashToken(token: string) {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))));
}

export async function issueCapability(room: string, scope: Scope, expiresAt: number, now: number) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const record = { ...scope, room, hash: await hashToken(token), expiresAt };
  if (!validTime(now) || !isCapabilityRecord(record) || expiresAt <= now)
    throw new TypeError('Invalid Paint capability scope or expiry.');
  return { token, record };
}

export async function authorizeCapability(
  record: unknown,
  token: unknown,
  room: string,
  action: RoomAction,
  now: number,
): Promise<boolean> {
  if (!isCapabilityRecord(record) || !validToken(token) || !validTime(now)) return false;
  if (record.room !== room || record.expiresAt <= now || record.hash !== (await hashToken(token))) return false;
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
