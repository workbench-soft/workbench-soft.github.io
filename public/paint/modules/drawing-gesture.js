// Generated from src/paint/engine/drawing-gesture.ts. Do not edit directly.
import { strokeRegion } from './dirty-region.js';

export function drawingSamples(event, freehand) {
  const samples = freehand ? event.getCoalescedEvents?.() : null;
  return samples?.length
    ? [
        ...samples.map((sample) => ({
          clientX: sample.clientX,
          clientY: sample.clientY,
          pointerId: event.pointerId,
          pointerType: event.pointerType,
          pressure: sample.pressure,
          type: 'pointermove',
          shiftKey: event.shiftKey,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
        })),
        event,
      ]
    : [event];
}

export function gestureCommitRegion(gesture, shape, width, height) {
  return shape
    ? strokeRegion(
        gesture.from ?? gesture.start,
        gesture.last,
        gesture.kind === 'arrow' ? Math.max(20, gesture.width * 8) : gesture.width,
        width,
        height,
      )
    : gesture.commitRegion;
}
