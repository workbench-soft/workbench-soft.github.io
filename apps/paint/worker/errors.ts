export class RoomError extends Error {
  constructor(
    readonly status: number,
    readonly reason: string,
  ) {
    super(reason);
  }
}
export function fail(status: number, reason: string): never {
  throw new RoomError(status, reason);
}
export function errorResponse(error: unknown) {
  const status = error instanceof RoomError ? error.status : 503;
  const reason = error instanceof RoomError ? error.reason : 'storage-unavailable';
  if (status >= 500) console.error(JSON.stringify({ event: 'paint-service-error', status, reason }));
  return Response.json({ v: 1, error: reason }, { status, headers: { 'Cache-Control': 'no-store' } });
}
export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(400, 'invalid-request');
  return value as Record<string, unknown>;
}
export function exactKeys(value: Record<string, unknown>, names: readonly string[]) {
  if (Object.keys(value).some((key) => !names.includes(key))) fail(400, 'unsupported-field');
}
