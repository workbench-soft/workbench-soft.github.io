import { strokeRegion } from './dirty-region.js';
import type { DirtyRegion } from './dirty-region.js';

type Point = { x: number; y: number };
type Sample = { clientX: number; clientY: number; pressure: number };
type DrawingEvent = Sample & {
  pointerId: number;
  pointerType: string;
  type: string;
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  getCoalescedEvents?: () => readonly Sample[];
};
type Gesture = {
  kind: string;
  start: Point;
  from?: Point;
  last: Point;
  width: number;
  commitRegion?: DirtyRegion;
};

export function drawingSamples(event: DrawingEvent, freehand: boolean) {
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

export function gestureCommitRegion(gesture: Gesture, shape: boolean, width: number, height: number) {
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
