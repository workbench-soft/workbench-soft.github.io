import { changedSelectionBounds } from './gesture-finalization.js';
import type { DirtyRegion } from './dirty-region.js';

type MaskPorts<G> = {
  restore(gesture: G): void;
  clearStroke(): void;
  select(): void;
  updateBounds(): void;
  overlay(): void;
  pointer(): void;
  resize(): void;
  selected(): boolean;
  open(): void;
};
export function completeInpaintMask<G>(gesture: G, cancel: boolean, ports: MaskPorts<G>) {
  if (cancel) ports.restore(gesture);
  ports.clearStroke();
  ports.select();
  ports.updateBounds();
  ports.overlay();
  ports.pointer();
  ports.resize();
  if (!cancel && ports.selected()) ports.open();
}

type Resize<S> = { documentBefore: S; bounds: DirtyRegion; target: DirtyRegion };
type ResizePorts<S, G> = {
  restore(state: S): void;
  restoreMask(gesture: G): void;
  markResize(state: S): void;
  remember(state: S): void;
  layers(): void;
  updateBounds(): void;
  render(): void;
  overlay(): void;
  resize(): void;
};
export function completeSelectionResize<S, G extends Resize<S>>(gesture: G, cancel: boolean, ports: ResizePorts<S, G>) {
  if (cancel || !changedSelectionBounds(gesture.bounds, gesture.target)) {
    ports.restore(gesture.documentBefore);
    ports.restoreMask(gesture);
  } else {
    ports.markResize(gesture.documentBefore);
    ports.remember(gesture.documentBefore);
    ports.layers();
  }
  ports.updateBounds();
  ports.render();
  ports.overlay();
  ports.resize();
}
