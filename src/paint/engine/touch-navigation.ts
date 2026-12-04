import { exceedsTouchSlop } from './pointer-input.js';
import type { createTouchTracker } from './pointer-input.js';

type Point = { x: number; y: number };
type TouchEvent = { pointerId: number; preventDefault(): void };
type MovePorts<E> = {
  localPoint(event: E): Point;
  beginPan(dx: number, dy: number): void;
  zoom(ratio: number, from: Point, to: Point): void;
  drag(dx: number, dy: number): void;
};
type EndPorts<E> = { begin(): void; finishPan(cancel: boolean): void; start(event: E): void; resize(): void };

export function createTouchNavigation<E extends TouchEvent>(touches: ReturnType<typeof createTouchTracker>) {
  let pinch: ReturnType<typeof touches.metrics> = null;
  let navigating = false;
  let pending: E | null = null;
  return {
    get navigating() {
      return navigating;
    },
    get pinch() {
      return pinch;
    },
    begin(event: E, point: Point, defer: () => boolean, cancelGesture: () => void) {
      touches.set(event.pointerId, point);
      if (touches.size >= 2 || navigating) {
        event.preventDefault();
        pending = null;
        cancelGesture();
        navigating = true;
        if (touches.size === 2) pinch = touches.metrics();
        return 'navigate';
      }
      if (defer()) {
        pending = event;
        return 'defer';
      }
      return 'draw';
    },
    move(event: E, point: Point, ports: MovePorts<E>) {
      if (!touches.has(event.pointerId)) return false;
      const previous = touches.update(event.pointerId, point);
      if (pending?.pointerId === event.pointerId) {
        const origin = ports.localPoint(pending);
        if (exceedsTouchSlop(origin, point)) {
          pending = null;
          navigating = true;
          ports.beginPan(point.x - origin.x, point.y - origin.y);
        }
        return true;
      }
      if (!navigating) return false;
      if (touches.size >= 2 && pinch) {
        const next = touches.metrics()!;
        ports.zoom(next.distance / pinch.distance, pinch.center, next.center);
        pinch = next;
      } else if (touches.size === 1) {
        ports.drag(point.x - previous!.x, point.y - previous!.y);
      }
      return true;
    },
    end(event: E, cancel: boolean, ports: EndPorts<E>) {
      if (!touches.delete(event.pointerId)) return false;
      if (navigating) {
        pinch = touches.size >= 2 ? touches.metrics() : null;
        if (touches.size === 1) ports.begin();
        if (!touches.size) {
          navigating = false;
          ports.finishPan(cancel);
        }
        return true;
      }
      if (pending?.pointerId === event.pointerId) {
        const down = pending;
        pending = null;
        if (!cancel) ports.start(down);
        ports.resize();
        return true;
      }
      return false;
    },
    reset() {
      pinch = null;
      pending = null;
      navigating = false;
    },
  };
}
