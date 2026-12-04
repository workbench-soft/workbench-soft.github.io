import type { TransformGesture, TransformPoint } from './transform-command-types.js';

type Ports = {
  set(gesture: TransformGesture | null): void;
  move(gesture: TransformGesture, point: TransformPoint, preserve: boolean, bypass: boolean): void;
  finish(gesture: TransformGesture, cancelled: boolean): void;
  syncTool(): void;
  say(message: string): void;
};

export function runImmediateTransform(gesture: TransformGesture, end: TransformPoint, ports: Ports) {
  ports.set(gesture);
  let cancelled = false;
  try {
    ports.move(gesture, end, false, true);
  } catch (error) {
    cancelled = true;
    ports.say('Could not transform layer: ' + (error instanceof Error ? error.message : String(error)));
  } finally {
    ports.set(null);
    try {
      ports.finish(gesture, cancelled);
    } finally {
      ports.syncTool();
    }
  }
}
