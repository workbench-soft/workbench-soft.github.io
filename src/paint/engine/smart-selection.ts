import type { SmartPoint, SmartResult } from './smart-selection-session-types.js';

type Ports = {
  size(): { width: number; height: number };
  selectExisting(point: SmartPoint): boolean;
  editable(): boolean;
  target(point: SmartPoint): void;
  feather(): number;
  method(): string;
  recognize(point: SmartPoint, width: number, height: number, method: string, result: SmartResult): void;
  apply(coverage: Uint8Array, pw: number, ph: number, w: number, h: number, mode: string, radius: number): void;
  selected(): boolean;
  refinable(value: boolean): void;
  move(): boolean;
  say(message: string): void;
};

export function selectSmartPoint(point: SmartPoint, mode: string, ports: Ports) {
  const { width, height } = ports.size();
  if (
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y) ||
    point.x < 0 ||
    point.y < 0 ||
    point.x >= width ||
    point.y >= height
  ) {
    ports.say('Choose coordinates inside the image.');
    return;
  }
  if (mode === 'replace' && ports.selectExisting(point)) return;
  if (!ports.editable()) {
    ports.say('Select a visible, unlocked layer first.');
    return;
  }
  ports.target({ x: Math.floor(point.x), y: Math.floor(point.y) });
  const radius = ports.feather();
  ports.recognize(point, width, height, ports.method(), (coverage, pw, ph, fallback) => {
    ports.apply(coverage, pw, ph, width, height, mode, radius);
    const selected = ports.selected();
    ports.refinable(selected && mode === 'replace' && radius === 0);
    if (!selected) {
      ports.say('No pixels selected.');
      return;
    }
    const next = ports.move() ? 'Move active; drag to move it.' : 'Press V or hold Alt and drag it.';
    ports.say((fallback ? 'Object selected using fast recognition. AI unavailable. ' : 'Object selected. ') + next);
  });
}
