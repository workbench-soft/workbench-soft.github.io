import type { TransformGesture, TransformPoint } from './transform-command-types.js';

type Ports<G extends TransformGesture> = {
  set(gesture: G | null): void;
  move(gesture: G, point: TransformPoint, preserve: boolean, bypass: boolean): void;
  finish(gesture: G, cancelled: boolean): void;
  syncTool(): void;
  say(message: string): void;
};

export function runImmediateTransform<G extends TransformGesture>(gesture: G, end: TransformPoint, ports: Ports<G>) {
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
