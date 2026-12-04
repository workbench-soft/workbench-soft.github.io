import type { FinishInput } from './input-types.js';
import type { MoveInput } from './input-types.js';
import { drawing } from './state-drawing.js';
import { input } from './state-input.js';
import { shared } from './state-shared.js';
import { move, paintGesture } from './pointer-move.js';
import { finishGesture } from './gesture-complete.js';
import { syncTemporaryTool } from './temporary-tools.js';
import { createGestureQueue } from '../engine/gesture-queue.js';
import { incrementalDrag } from '../engine/gesture-modifiers.js';
import { drawingSamples } from '../engine/drawing-gesture.js';

export function queueGestureMove(e: PointerEvent) {
  const g = input.gesture;
  if (!g) return;
  const freehand = incrementalDrag(g) && g.kind !== 'pan';
  const events = drawingSamples(e, freehand);
  drawing.gestureQueue.enqueue(events, freehand);
}

export function finish(e: FinishInput, cancel = false) {
  finishGesture(e, cancel);
  shared.sharedPresence?.end();
  syncTemporaryTool();
  shared.sharedEditor?.flush();
}

export function initializeGestureQueue() {
  drawing.gestureQueue = createGestureQueue<MoveInput>(requestAnimationFrame, cancelAnimationFrame, (batch) => {
    const g = input.gesture;
    if (!g) return;
    const freehand = incrementalDrag(g) && g.kind !== 'pan';
    if (freehand) {
      for (const event of batch) move(event, true);
      paintGesture(g);
    } else {
      const last = batch.at(-1);
      if (last) move(last);
    }
  });
}
