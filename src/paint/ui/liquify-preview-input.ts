import type { LiquifyBrush } from '../engine/liquify-stroke.js';
import type { KeyboardStroke } from './liquify-keyboard-brush.js';
import { liquifyPreviewPoint, type ClientPoint, type PreviewGeometry } from './liquify-preview-point.js';
import { createLiquifyPreviewStroke, keyboardPointer, type PreviewStrokePorts } from './liquify-preview-stroke.js';

type Sample = ClientPoint & {
  pointerId: number;
  pointerType: string;
  button: number;
  getCoalescedEvents?: () => readonly ClientPoint[];
};
type Ports = PreviewStrokePorts & { geometry(): PreviewGeometry; brush(): LiquifyBrush };

// The host owns navigation, accessibility and session lifetime. It supplies the
// image content rectangle and forwards pointer events without resizing the raster.
export function createLiquifyPreviewInput(ports: Ports) {
  const stroke = createLiquifyPreviewStroke(ports);
  const touches = new Set<number>();
  function down(event: Sample): 'draw' | 'navigate' | 'ignore' {
    if (event.pointerType === 'touch') {
      if (stroke.active !== undefined && !touches.has(stroke.active)) return 'ignore';
      touches.add(event.pointerId);
      if (touches.size > 1) {
        stroke.discard();
        return 'navigate';
      }
    }
    if (
      stroke.active !== undefined ||
      (touches.size && event.pointerType !== 'touch') ||
      !ports.enabled() ||
      event.button !== 0
    )
      return 'ignore';
    const point = liquifyPreviewPoint(event, ports.geometry());
    if (!point) return 'ignore';
    return stroke.begin(event.pointerId, point, ports.brush()) ? 'draw' : 'ignore';
  }
  function move(event: Sample) {
    if (stroke.active !== event.pointerId) return;
    if (!ports.enabled()) return stroke.discard();
    const view = ports.geometry();
    const points = [...(event.getCoalescedEvents?.() ?? []), event].map((sample) =>
      liquifyPreviewPoint(sample, view, true),
    );
    if (!points.at(-1)) return stroke.discard();
    stroke.move(points.filter((point): point is NonNullable<typeof point> => point !== null));
  }
  const keyboard: KeyboardStroke = {
    get active() {
      return stroke.active === keyboardPointer;
    },
    begin: (point) => !touches.size && stroke.begin(keyboardPointer, point, ports.brush()),
    move: (point) => {
      if (keyboard.active) stroke.move([point]);
    },
    finish: () => {
      if (keyboard.active) stroke.finish();
    },
    discard: () => {
      if (keyboard.active) stroke.discard();
    },
  };
  return {
    keyboard,
    ownsPointer(id: number) {
      return stroke.active === id || touches.has(id);
    },
    down,
    move,
    finish: stroke.finish,
    discard: stroke.discard,
    end(event: Sample, canceled = false) {
      if (stroke.active === event.pointerId) {
        if (canceled) stroke.discard();
        else {
          move(event);
          stroke.finish();
        }
      }
      touches.delete(event.pointerId);
    },
    lostCapture(id: number) {
      if (stroke.active !== id) return;
      touches.delete(id);
      stroke.discard();
    },
    reset() {
      touches.clear();
      stroke.discard();
    },
  };
}
