type Input = { pointerId: number; pointerType?: string; clientX?: number; clientY?: number; shiftKey?: boolean };
type Gesture<A> = { kind: string; pointerId?: number; axis?: A | null };
type Ports<A, G> = {
  current(): G | null;
  discard(): void;
  flush(): void;
  move(event: Input): void;
  clearGesture(): void;
  clearGuides(): void;
  pointer(point: { clientX: number; clientY: number } | null): void;
  axis(axis: A | null): void;
  flushView(): void;
  resize(): void;
  stopPan(): void;
  releasePan(): void;
  refreshPointer(): void;
  mask(gesture: G, cancel: boolean): void;
  selectionResize(gesture: G, cancel: boolean): void;
  transform(gesture: G, cancel: boolean): void;
  drawing(gesture: G, cancel: boolean): void;
};

export function completeGesture<A, G extends Gesture<A>>(event: Input, cancel: boolean, ports: Ports<A, G>) {
  const gesture = ports.current();
  if (!gesture || gesture.pointerId !== event.pointerId) return;
  if (cancel) ports.discard();
  else {
    ports.flush();
    ports.move(event);
  }
  ports.clearGesture();
  ports.clearGuides();
  if (gesture.kind === 'inpaintBrush' || gesture.kind === 'inpaintMaskTransform') {
    ports.mask(gesture, cancel);
    return;
  }
  const pointer = () => ports.pointer({ clientX: event.clientX!, clientY: event.clientY! });
  if (cancel || event.pointerType === 'touch') {
    ports.pointer(null);
    ports.axis(null);
  } else if (gesture.kind !== 'pan') {
    pointer();
    ports.axis(event.shiftKey ? (gesture.axis ?? null) : null);
  }
  if (gesture.kind === 'pan') {
    ports.axis(null);
    if (cancel) ports.pointer(null);
    else if (event.pointerType !== 'touch') pointer();
    ports.flushView();
    ports.resize();
    if (cancel) ports.stopPan();
    else ports.releasePan();
    return;
  }
  ports.refreshPointer();
  if (gesture.kind === 'resize') ports.selectionResize(gesture, cancel);
  else if (gesture.kind === 'transform') ports.transform(gesture, cancel);
  else ports.drawing(gesture, cancel);
}
