export const ROOM_FAILURE_HEADER = 'x-kinetic-room-failure';

const failures = [
  'spending-cap',
  'storage-full',
  'storage-timeout',
  'storage-load',
  'account-load',
  'quota',
  'overloaded',
  'retryable',
  'type-error',
  'reference-error',
  'unexpected',
] as const;
export type RoomFailure = (typeof failures)[number];

export function isRoomFailure(value: unknown): value is RoomFailure {
  return failures.some((failure) => failure === value);
}

type FailureDetails = { message?: unknown; name?: unknown; overloaded?: unknown; retryable?: unknown };

export function classifyRoomFailure(error: unknown): RoomFailure {
  const details: FailureDetails = error && typeof error === 'object' ? error : {};
  const message = typeof details.message === 'string' ? details.message : '';
  if (/spending (?:cap|limit)/i.test(message)) return 'spending-cap';
  if (/SQLITE_FULL|database or disk is full/i.test(message)) return 'storage-full';
  if (/storage operation exceeded timeout/i.test(message)) return 'storage-timeout';
  if (/too many concurrent storage operations/i.test(message)) return 'storage-load';
  if (/account is generating too much load/i.test(message)) return 'account-load';
  if (/quota|free tier|daily limit|request limit exceeded|storage limit exceeded/i.test(message)) return 'quota';
  if (details.overloaded === true || /Durable Object is overloaded/i.test(message)) return 'overloaded';
  if (details.retryable === true) return 'retryable';
  if (details.name === 'TypeError') return 'type-error';
  if (details.name === 'ReferenceError') return 'reference-error';
  return 'unexpected';
}

// A failed room lookup or request must not expose internal exception text or
// be repeated here. Cloudflare performs its own safe transport retries.
export async function fetchRoomBoundary(fetchRoom: () => Promise<Response>) {
  try {
    return await fetchRoom();
  } catch (error) {
    const failure = classifyRoomFailure(error);
    console.error('KINETIC_ROOM_UNAVAILABLE', failure);
    return new Response('Room service unavailable', {
      status: 503,
      headers: { 'Cache-Control': 'no-store', [ROOM_FAILURE_HEADER]: failure },
    });
  }
}
