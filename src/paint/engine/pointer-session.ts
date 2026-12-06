import type { SessionPointer, PointerSessionPorts } from './pointer-session-types.js';

export function beginPointerSession<E extends SessionPointer>(event: E, ports: PointerSessionPorts<E>) {
  const { loading, gesture } = ports.state();
  if (loading || (event.pointerType !== 'touch' && ports.touches.size)) return;
  if (event.pointerType === 'touch') {
    if (gesture && (gesture.pointerId === undefined || !ports.touches.has(gesture.pointerId))) return;
    const action = ports.beginNavigation(event, () => {
      const current = ports.state().gesture;
      if (current?.pointerId !== undefined) ports.cancelGesture(current.pointerId);
    });
    if (action !== 'draw') {
      if (action === 'navigate') ports.clearPointer();
      ports.capture(event.pointerId);
      if (action === 'navigate') ports.refreshNavigation();
      return;
    }
  }
  ports.start(event);
  ports.modifiers(event);
}

export function movePointerSession<E extends SessionPointer>(event: E, ports: PointerSessionPorts<E>) {
  if (ports.touches.has(event.pointerId)) {
    if (ports.moveNavigation(event)) return;
  } else if (ports.touches.size || (event.pointerType === 'touch' && !ports.state().gesture)) return;
  const gesture = ports.state().gesture;
  if (gesture && gesture.pointerId !== event.pointerId) return;
  if (gesture?.kind === 'pan') {
    ports.syncModifiers(event);
    ports.move(event);
    return;
  }
  ports.track(event);
  ports.queue(event);
}

export function endPointerSession<E extends SessionPointer>(event: E, cancel: boolean, ports: PointerSessionPorts<E>) {
  if (!ports.endNavigation(event, cancel)) ports.finish(event, cancel);
}

export function cancelPointerSession<E extends SessionPointer>(ports: PointerSessionPorts<E>) {
  ports.stopMotion();
  const captured = new Set(ports.touches.keys());
  const gesture = ports.state().gesture;
  if (gesture?.pointerId !== undefined) {
    captured.add(gesture.pointerId);
    ports.cancelGesture(gesture.pointerId);
  }
  ports.touches.clear();
  for (const id of captured) ports.releaseCapture(id);
  ports.resetNavigation();
  ports.clearPointer();
  ports.clearHover();
  ports.refreshNavigation();
  ports.resize();
}
