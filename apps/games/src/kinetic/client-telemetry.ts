import {
  CLIENT_EVENT_PATH,
  errorSignature,
  type ClientEvent,
  type ClientFields,
} from '../shared/kinetic-client-event.ts';

// W01/Q03: counts browser errors, WebGL losses and reconnects for Copy
// diagnostics, and sends a few anonymous reports per page to the Worker.
export const CLIENT_SEND_LIMIT = 5;
const RECENT_LIMIT = 10;
type Entry = { at: string; event: ClientEvent; kind?: string; signature?: string };
type Send = (body: string) => boolean;

const counts: Record<ClientEvent, number> = { client_error: 0, client_webgl_lost: 0, client_reconnect: 0 };
const recent: Entry[] = [];
const seen = new Set<string>();
let sent = 0;
let installed = false;

function beacon(body: string) {
  try {
    return navigator.sendBeacon?.(CLIENT_EVENT_PATH, new Blob([body], { type: 'text/plain' })) ?? false;
  } catch {
    return false;
  }
}

export function recordClientEvent(event: ClientEvent, fields: ClientFields = {}, send: Send = beacon) {
  counts[event]++;
  const kind = typeof fields.kind === 'string' ? fields.kind : undefined;
  const signature = typeof fields.signature === 'string' ? fields.signature : undefined;
  recent.push({ at: new Date().toISOString(), event, kind, signature });
  if (recent.length > RECENT_LIMIT) recent.shift();
  const key = event + ':' + (signature ?? kind ?? '');
  if (seen.has(key) || sent >= CLIENT_SEND_LIMIT) return false;
  seen.add(key);
  sent++;
  const online = typeof navigator === 'undefined' ? undefined : navigator.onLine;
  return send(JSON.stringify({ event, fields: { ...fields, count: counts[event], online } }));
}

export function recordClientError(error: unknown, send: Send = beacon) {
  const named = error instanceof Error ? error : undefined;
  const kind = named && /^[A-Za-z]{1,32}$/.test(named.name) ? named.name : 'Error';
  const frame = named?.stack?.split('\n').find((line) => line.includes('/')) ?? '';
  const text = kind + ':' + (named?.message ?? String(error)) + ':' + frame.trim();
  return recordClientEvent('client_error', { kind, signature: errorSignature(text) }, send);
}

export function installClientTelemetry(target: Pick<Window, 'addEventListener'> = window) {
  if (installed) return;
  installed = true;
  target.addEventListener('error', (event) =>
    recordClientError((event as ErrorEvent).error ?? (event as ErrorEvent).message),
  );
  target.addEventListener('unhandledrejection', (event) => recordClientError((event as PromiseRejectionEvent).reason));
}

export function clientTelemetrySnapshot() {
  return { counts: { ...counts }, recent: recent.map((entry) => ({ ...entry })) };
}

export function resetClientTelemetryForTest() {
  for (const key of Object.keys(counts) as ClientEvent[]) counts[key] = 0;
  recent.length = 0;
  seen.clear();
  sent = 0;
  installed = false;
}
