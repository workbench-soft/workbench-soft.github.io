type Point = { x: number; y: number };
type Reply = {
  id?: unknown;
  phase?: unknown;
  error?: unknown;
  w?: unknown;
  h?: unknown;
  mask?: unknown;
  fallback?: unknown;
};
type Events = {
  progress(message: string): void;
  error(message: string): void;
  invalid(message: string): void;
  result(mask: Uint8Array, fallback?: boolean): void;
};

const phases: Record<string, string> = {
  loading: 'Loading local AI model…',
  encoding: 'Analyzing image…',
  decoding: 'Finding object outline…',
};
export const unreadableSmartReply = 'Could not read the recognition result.';

export function smartPromptGeometry(point: Point, w: number, h: number) {
  const scale = Math.min(1, 1024 / Math.max(w, h));
  const pw = Math.max(1, Math.round(w * scale));
  const ph = Math.max(1, Math.round(h * scale));
  const x = Math.min(pw - 1, Math.floor((point.x * pw) / w));
  const y = Math.min(ph - 1, Math.floor((point.y * ph) / h));
  return { pw, ph, x, y };
}

export function dispatchSmartReply(data: unknown, id: number, valid: boolean, pw: number, ph: number, events: Events) {
  // The same worker can serve successive requests. Ignore replies without a matching ID.
  if (!valid || !data || typeof data !== 'object' || !('id' in data) || data.id !== id) return;
  const { phase, error, w, h, mask, fallback }: Reply = data;
  if (phase !== undefined) {
    if (typeof phase !== 'string') events.invalid(unreadableSmartReply);
    else if (Object.hasOwn(phases, phase)) events.progress(phases[phase]);
    return;
  }
  if (error !== undefined) {
    if (typeof error === 'string' && error.length > 0) events.error(error);
    else events.invalid(unreadableSmartReply);
    return;
  }
  if (fallback !== undefined && typeof fallback !== 'boolean') {
    events.invalid(unreadableSmartReply);
    return;
  }
  if (w !== pw || h !== ph || !(mask instanceof Uint8Array) || mask.length !== pw * ph) {
    events.invalid('Unexpected mask size.');
    return;
  }
  events.result(mask, fallback);
}
