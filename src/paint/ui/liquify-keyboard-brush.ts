import type { RetouchPoint } from '../engine/retouch-stroke.js';

type Key = { key: string; shiftKey: boolean; repeat: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean };
export type KeyboardStroke = {
  readonly active: boolean;
  begin(point: RetouchPoint): boolean;
  move(point: RetouchPoint): void;
  finish(): void;
  discard(): void;
};
type Ports = {
  width: number;
  height: number;
  size(): number;
  stroke: KeyboardStroke;
  moved(): void;
  zoom(ratio: number): void;
  fit(): void;
};

const arrows: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

// The brush position is in image pixels, so strokes stay the same at every zoom.
export function createLiquifyKeyboardBrush(ports: Ports) {
  const { stroke, width, height } = ports;
  let point = { x: width / 2, y: height / 2 };
  const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value));

  function travel([dx, dy]: readonly [number, number], far: boolean) {
    const step = Math.max(1, Math.round(ports.size() / 8)) * (far ? 4 : 1);
    point = { x: clamp(point.x + dx * step, width), y: clamp(point.y + dy * step, height) };
    if (stroke.active) stroke.move(point);
    ports.moved();
  }
  return {
    get point() {
      return point;
    },
    place(next: RetouchPoint) {
      if (!stroke.active) point = { ...next };
    },
    /** Returns whether the preview used the key. */
    press(event: Key) {
      if (event.ctrlKey || event.metaKey || event.altKey) return false;
      if (Object.hasOwn(arrows, event.key)) travel(arrows[event.key], event.shiftKey);
      else if (event.key === ' ' || event.key === 'Enter') {
        // Holding the key must not chop the stroke into many short ones.
        if (event.repeat) return true;
        if (stroke.active) stroke.finish();
        else stroke.begin(point);
      } else if (event.key === 'Escape') {
        if (!stroke.active) return false;
        stroke.discard();
      } else if (event.key === '+' || event.key === '=') ports.zoom(1.25);
      else if (event.key === '-' || event.key === '_') ports.zoom(0.8);
      else if (event.key === '0') ports.fit();
      else return false;
      return true;
    },
  };
}
