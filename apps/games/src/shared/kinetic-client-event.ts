// W01/Q03 browser report contract, shared by the page and the Worker.
export const CLIENT_EVENT_PATH = '/api/kinetic/client-event';
export const CLIENT_EVENT_MAX_BYTES = 1024;
export const CLIENT_EVENTS = ['client_error', 'client_webgl_lost', 'client_reconnect'] as const;
export type ClientEvent = (typeof CLIENT_EVENTS)[number];
// Only these keys pass; each value must still be a short token or a number.
export const CLIENT_FIELDS = ['kind', 'signature', 'count', 'renderer', 'online', 'offline', 'busy'] as const;
export type ClientFields = Partial<Record<(typeof CLIENT_FIELDS)[number], string | number | boolean>>;
export type ClientReport = { event: ClientEvent; fields: ClientFields };

export function isClientEvent(value: unknown): value is ClientEvent {
  return CLIENT_EVENTS.some((event) => event === value);
}

export function parseClientReport(text: string): ClientReport | undefined {
  if (text.length > CLIENT_EVENT_MAX_BYTES) return;
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return;
  }
  const report = value as { event?: unknown; fields?: unknown } | null;
  if (!report || !isClientEvent(report.event)) return;
  const raw = report.fields && typeof report.fields === 'object' ? (report.fields as Record<string, unknown>) : {};
  const fields: ClientFields = {};
  for (const key of CLIENT_FIELDS) {
    const field = raw[key];
    if (typeof field === 'string' || typeof field === 'number' || typeof field === 'boolean') fields[key] = field;
  }
  return { event: report.event, fields };
}

// FNV-1a: a short stable code for an error, with no message text sent.
export function errorSignature(text: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}
