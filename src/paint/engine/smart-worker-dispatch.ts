type Point = { x: number; y: number };
type Reply = {
  id: number;
  phase?: string;
  error?: string;
  w?: number;
  h?: number;
  mask?: Uint8Array;
  fallback?: boolean;
};
type Events = {
  progress(message: string): void;
  error(message: string): void;
  invalidMask(): void;
  result(mask: Uint8Array, fallback?: boolean): void;
};

const phases: Record<string, string> = {
  loading: 'Loading local AI model…',
  encoding: 'Analyzing image…',
  decoding: 'Finding object outline…',
};

export function smartPromptGeometry(point: Point, w: number, h: number) {
  const scale = Math.min(1, 1024 / Math.max(w, h));
  const pw = Math.max(1, Math.round(w * scale));
  const ph = Math.max(1, Math.round(h * scale));
  const x = Math.min(pw - 1, Math.floor((point.x * pw) / w));
  const y = Math.min(ph - 1, Math.floor((point.y * ph) / h));
  return { pw, ph, x, y };
}

export function dispatchSmartReply(data: Reply, id: number, valid: boolean, pw: number, ph: number, events: Events) {
  if (data.id !== id || !valid) return;
  if (data.phase) {
    const message = phases[data.phase];
    if (message) events.progress(message);
    return;
  }
  if (data.error) {
    events.error(data.error);
    return;
  }
  if (data.w !== pw || data.h !== ph || data.mask?.length !== pw * ph) {
    events.invalidMask();
    return;
  }
  events.result(data.mask, data.fallback);
}
