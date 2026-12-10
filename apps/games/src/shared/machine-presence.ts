// Ephemeral room presence: selection and drag claims that expire unless refreshed.
export const PRESENCE = 'presence';
export const PRESENCE_VERSION = 1;
export const PRESENCE_TTL = 8000;
export const PRESENCE_REFRESH = 4000;
export const PRESENCE_MIN_INTERVAL = 150;
export const PRESENCE_PARTS = 16;
export const PRESENCE_COLOURS = 8;
export const PRESENCE_SHAPES = 4;
const idPattern = /^[a-zA-Z0-9-]{1,48}$/;
const codeLetters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

export type ClientPresence = { t: typeof PRESENCE; v: typeof PRESENCE_VERSION; selected: string[]; dragging?: string };
export type PresenceClaim = { selected: string[]; dragging?: string };
export type PresenceBroadcast = PresenceClaim & {
  t: typeof PRESENCE;
  id: string;
  label: number;
  code: string;
  colorIndex: number;
  expiresAt: number;
  ttl: number;
};

const partId = (value: unknown): value is string => typeof value === 'string' && idPattern.test(value);

export function parseClaim(value: Record<string, unknown>): PresenceClaim | undefined {
  const { selected, dragging } = value;
  if (!Array.isArray(selected) || selected.length > PRESENCE_PARTS || !selected.every(partId)) return;
  if (dragging !== undefined && !partId(dragging)) return;
  const ids = [...new Set(selected)];
  return dragging === undefined ? { selected: ids } : { selected: ids, dragging };
}

export function parseClientPresence(value: unknown): PresenceClaim | undefined {
  if (!value || typeof value !== 'object') return;
  const msg = value as Record<string, unknown>;
  if (msg.t !== PRESENCE || msg.v !== PRESENCE_VERSION) return;
  return parseClaim(msg);
}

const whole = (n: unknown, max: number): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < max;

export function parsePresenceBroadcast(value: unknown): PresenceBroadcast | undefined {
  if (!value || typeof value !== 'object') return;
  const msg = value as Record<string, unknown>;
  const claim = parseClaim(msg);
  if (msg.t !== PRESENCE || !claim || typeof msg.id !== 'string' || msg.id.length > 64) return;
  if (!whole(msg.label, 1000) || !whole(msg.colorIndex, PRESENCE_COLOURS)) return;
  if (typeof msg.code !== 'string' || !/^[A-Z]{2}$/.test(msg.code)) return;
  const ttl = whole(msg.ttl, PRESENCE_TTL + 1) ? msg.ttl : PRESENCE_TTL;
  const expiresAt = typeof msg.expiresAt === 'number' ? msg.expiresAt : 0;
  return {
    ...claim,
    t: PRESENCE,
    id: msg.id,
    label: msg.label,
    code: msg.code,
    colorIndex: msg.colorIndex,
    ttl,
    expiresAt,
  };
}

export const emptyClaim = (claim: PresenceClaim) => !claim.selected.length && !claim.dragging;

// Two stable letters from a participant or socket id, so badges differ beyond colour.
export function presenceCode(id: string): string {
  let hash = 2166136261;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return codeLetters[hash % codeLetters.length] + codeLetters[(hash >>> 8) % codeLetters.length];
}
