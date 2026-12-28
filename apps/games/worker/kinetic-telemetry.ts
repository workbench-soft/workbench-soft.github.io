// W01/Q03 structured events. Names and fields are allowlisted scalars, so a
// room id, invite, cookie, blueprint or message text cannot reach the logs.
export const TELEMETRY_TAG = 'KINETIC_EVENT';
export const TELEMETRY_SCHEMA = 1;
export const TELEMETRY_EVENTS = [
  'room_start',
  'room_write',
  'room_empty',
  'socket_join',
  'socket_reject',
  'socket_close',
  'run_start',
  'run_end',
  'run_timeout',
  'run_overload',
  'save_failed',
  'client_error',
  'client_webgl_lost',
  'client_reconnect',
] as const;
export type TelemetryEvent = (typeof TELEMETRY_EVENTS)[number];
export type TelemetryValue = number | boolean | string;
export type TelemetryFields = Readonly<Record<string, TelemetryValue | undefined>>;

// One isolate logs at most this many events of one name per minute; the
// next accepted event of that name reports how many were dropped.
export const TELEMETRY_LIMIT_PER_MINUTE = 120;
const WINDOW_MS = 60_000;
const FIELD_LIMIT = 16;
const FIELD = /^[a-z][A-Za-z0-9]{0,23}$/;
const TOKEN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/;

type Bucket = { started: number; used: number; dropped: number };
const buckets = new Map<TelemetryEvent, Bucket>();
let version: string | undefined;

export function isTelemetryEvent(value: unknown): value is TelemetryEvent {
  return TELEMETRY_EVENTS.some((event) => event === value);
}

export function telemetryVersion(env: unknown) {
  const metadata = (env as { CF_VERSION_METADATA?: { id?: unknown } } | undefined)?.CF_VERSION_METADATA;
  if (typeof metadata?.id === 'string' && TOKEN.test(metadata.id)) version = metadata.id;
}

export function cleanTelemetryFields(fields: TelemetryFields) {
  const clean: Record<string, TelemetryValue> = {};
  for (const [key, value] of Object.entries(fields).slice(0, FIELD_LIMIT)) {
    if (!FIELD.test(key) || value === undefined) continue;
    if (typeof value === 'boolean') clean[key] = value;
    else if (typeof value === 'number' && Number.isFinite(value)) clean[key] = Math.round(value * 1000) / 1000;
    else if (typeof value === 'string' && TOKEN.test(value)) clean[key] = value;
  }
  return clean;
}

function admit(event: TelemetryEvent, now: number) {
  let bucket = buckets.get(event);
  if (!bucket || now - bucket.started >= WINDOW_MS) {
    bucket = { started: now, used: 0, dropped: bucket?.dropped ?? 0 };
    buckets.set(event, bucket);
  }
  if (bucket.used >= TELEMETRY_LIMIT_PER_MINUTE) {
    bucket.dropped++;
    return undefined;
  }
  bucket.used++;
  const dropped = bucket.dropped;
  bucket.dropped = 0;
  return dropped;
}

export type TelemetryOptions = { sample?: number; random?: () => number; now?: number };

export function emitTelemetry(event: TelemetryEvent, fields: TelemetryFields = {}, options: TelemetryOptions = {}) {
  const sample = Math.min(1, Math.max(0, options.sample ?? 1));
  if (sample < 1 && (options.random ?? Math.random)() >= sample) return false;
  const dropped = admit(event, options.now ?? Date.now());
  if (dropped === undefined) return false;
  console.log({
    tag: TELEMETRY_TAG,
    schemaVersion: TELEMETRY_SCHEMA,
    event,
    version,
    sample,
    ...(dropped ? { dropped } : {}),
    ...cleanTelemetryFields(fields),
  });
  return true;
}

export function resetTelemetryForTest() {
  buckets.clear();
  version = undefined;
}
