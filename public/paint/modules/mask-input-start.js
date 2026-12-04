// Generated from src/paint/engine/mask-input-start.ts. Do not edit directly.
import { canStartMaskGesture } from './gesture-start-routing.js';
export function beginMaskInput(event, point, corner, ports) {
  const editable = ports.editable();
  const generating = ports.generating();
  if (!editable || generating) {
    ports.say(
      generating ? 'Cancel or finish generation before editing the mask.' : 'Select a visible, unlocked layer.',
    );
    return;
  }
  const mode = ports.mode();
  const bounds = ports.bounds();
  if (!canStartMaskGesture(mode, corner, bounds, point)) return;
  const gesture = ports.create(bounds, point, mode, corner, ports.width());
  gesture.pointerId = event.pointerId;
  ports.set(gesture);
  ports.capture(event.pointerId);
  if (gesture.kind === 'inpaintBrush') {
    ports.selected();
    ports.stroke(gesture, point);
    ports.paint(gesture);
  }
}
