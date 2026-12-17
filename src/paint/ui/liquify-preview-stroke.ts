import { createGestureQueue } from '../engine/gesture-queue.js';
import type { LiquifyBrush } from '../engine/liquify-stroke.js';
import type { RetouchPoint } from '../engine/retouch-stroke.js';

export type PreviewStrokePorts = {
  enabled(): boolean;
  stroke: {
    begin(point: RetouchPoint, brush: LiquifyBrush): unknown;
    move(point: RetouchPoint): unknown;
    finish(): unknown;
    discard(): void;
  };
  capture(id: number): void;
  release(id: number): void;
  requestFrame(callback: () => void): number;
  cancelFrame(frame: number): void;
  onError(error: unknown): void;
};

// The keyboard owns a stroke like a pointer does, but has no capture to take or release.
export const keyboardPointer = -1;

export function createLiquifyPreviewStroke(ports: PreviewStrokePorts) {
  let active: number | undefined;
  const queue = createGestureQueue<RetouchPoint>(ports.requestFrame, ports.cancelFrame, (batch) => {
    if (active === undefined) return;
    if (!ports.enabled()) return discard();
    run(() => {
      for (const point of batch) ports.stroke.move(point);
    });
  });
  function release(id: number) {
    if (id === keyboardPointer) return;
    try {
      ports.release(id);
    } catch (error) {
      ports.onError(error);
    }
  }
  function discard() {
    queue.discard();
    const id = active;
    active = undefined;
    if (id === undefined) return;
    try {
      ports.stroke.discard();
    } catch (error) {
      ports.onError(error);
    } finally {
      release(id);
    }
  }
  function run(action: () => void) {
    try {
      action();
    } catch (error) {
      discard();
      ports.onError(error);
    }
  }
  function finish() {
    if (active === undefined) return;
    if (!ports.enabled()) return discard();
    queue.flush();
    const id = active;
    if (id === undefined) return;
    run(() => ports.stroke.finish());
    if (active !== undefined) {
      active = undefined;
      release(id);
    }
  }
  return {
    get active() {
      return active;
    },
    begin(id: number, point: RetouchPoint, brush: LiquifyBrush) {
      if (active !== undefined || !ports.enabled()) return false;
      active = id;
      run(() => {
        if (id !== keyboardPointer) ports.capture(id);
        ports.stroke.begin(point, brush);
      });
      return active !== undefined;
    },
    move(points: RetouchPoint[]) {
      if (active === undefined) return;
      if (!ports.enabled()) return discard();
      queue.enqueue(points, true);
    },
    finish,
    discard,
  };
}
