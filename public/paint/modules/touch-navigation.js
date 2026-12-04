// Generated from src/paint/engine/touch-navigation.ts. Do not edit directly.
import { exceedsTouchSlop } from './pointer-input.js';

export function createTouchNavigation(touches) {
  let pinch = null;
  let navigating = false;
  let pending = null;
  return {
    get navigating() {
      return navigating;
    },
    get pinch() {
      return pinch;
    },
    begin(event, point, defer, cancelGesture) {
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
    move(event, point, ports) {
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
        const next = touches.metrics();
        ports.zoom(next.distance / pinch.distance, pinch.center, next.center);
        pinch = next;
      } else if (touches.size === 1) {
        ports.drag(point.x - previous.x, point.y - previous.y);
      }
      return true;
    },
    end(event, cancel, ports) {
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
