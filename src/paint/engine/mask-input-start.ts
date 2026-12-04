import { canStartMaskGesture } from './gesture-start-routing.js';
import type { Point } from './axis-hover.js';
import type { DirtyRegion } from './dirty-region.js';

type MaskGesture = { kind: string; pointerId?: number };
type Ports<G extends MaskGesture> = {
  editable(): boolean;
  generating(): boolean;
  mode(): string;
  bounds(): DirtyRegion | null;
  width(): number;
  create(bounds: DirtyRegion | null, point: Point, mode: string, corner: string | undefined, width: number): G;
  set(gesture: G): void;
  capture(id: number): void;
  selected(): void;
  stroke(gesture: G, point: Point): void;
  paint(gesture: G): void;
  say(message: string): void;
};

export function beginMaskInput<G extends MaskGesture>(
  event: { pointerId: number },
  point: Point,
  corner: string | undefined,
  ports: Ports<G>,
) {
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
