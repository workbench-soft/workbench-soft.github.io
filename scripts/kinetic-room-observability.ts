import { randomUUID } from 'node:crypto';
import { isRoomFailure, ROOM_FAILURE_HEADER } from '../apps/games/worker/machine-room-unavailable.ts';

type Data = Record<string, unknown>;
const service = 'workbench-games';
const rayPattern = /^[a-f0-9]{16}(?:-[A-Z]{3})?$/;
const object = (value: unknown): Data =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Data) : {};

export async function probeRoomAdmission(request = fetch) {
  const room = randomUUID().replaceAll('-', '').slice(0, 24);
  const response = await request('https://games.workbench-soft.com/games/ws/machine/' + room + '/membership', {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
  const ray = response.headers.get('cf-ray') ?? '';
  const failure = response.headers.get(ROOM_FAILURE_HEADER);
  return {
    status: response.status,
    ray: rayPattern.test(ray) ? ray : null,
    ...(response.status === 503 && isRoomFailure(failure) ? { roomFailure: failure } : {}),
  };
}

export function roomTelemetryQuery(ray: string, from: number, to: number) {
  if (!rayPattern.test(ray) || !Number.isSafeInteger(from) || !Number.isSafeInteger(to) || to <= from)
    throw Error('Invalid diagnostic scope');
  const id = ray.slice(0, 16);
  return {
    queryId: 'kinetic-room-diagnostics',
    dry: true,
    view: 'events',
    timeframe: { from, to },
    limit: 20,
    parameters: {
      filterCombination: 'and',
      filters: [
        { key: '$metadata.service', operation: 'eq', type: 'string', value: service },
        { key: '$metadata.rayId', operation: 'regex', type: 'string', value: '^' + id + '(-[A-Z]{3})?$' },
      ],
    },
  };
}

function safeError(value: unknown) {
  if (typeof value !== 'string') return undefined;
  const clean = Array.from(value, (char) => {
    const code = char.charCodeAt(0);
    return code < 32 || code === 127 ? ' ' : char;
  }).join('');
  return clean
    .replace(/https?:\/\/\S+/gi, '[url]')
    .replace(/\b\S+@\S+\.\S+\b/g, '[address]')
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[ip]')
    .replace(/\b[a-z0-9_-]{16,}\b/gi, '[identifier]')
    .slice(0, 240);
}

// Only matching synthetic request events are projected. Do not return raw
// logs, request URLs, headers, response bodies, source or unrelated events.
export function roomTelemetryEvidence(value: unknown, ray: string) {
  if (!rayPattern.test(ray)) throw Error('Invalid diagnostic ray');
  const result = object(object(value).result);
  const events = object(result.events).events;
  if (!Array.isArray(events)) return [];
  return events.slice(0, 20).flatMap((event) => {
    const metadata = object(object(event).$metadata);
    const observed = metadata.rayId;
    if (
      metadata.service !== service ||
      typeof observed !== 'string' ||
      !rayPattern.test(observed) ||
      observed.slice(0, 16) !== ray.slice(0, 16)
    )
      return [];
    const error = safeError(metadata.errorTemplate ?? metadata.error);
    return error ? [{ error }] : [];
  });
}

export async function queryRoomTelemetry(account: string, token: string, ray: string, from: number, to: number) {
  if (!/^[a-f0-9]{32}$/i.test(account) || !token) throw Error('Diagnostic credentials unavailable');
  const base = 'https://api.cloudflare.com/client/v4/accounts/';
  const endpoint = base + account + '/workers/observability/telemetry/query';
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(roomTelemetryQuery(ray, from, to)),
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) return { status: response.status, errors: [] };
  return { status: response.status, errors: roomTelemetryEvidence(await response.json(), ray) };
}
