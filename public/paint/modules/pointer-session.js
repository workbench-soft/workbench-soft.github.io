// Generated from src/paint/engine/pointer-session.ts. Do not edit directly.
export function beginPointerSession(event, ports) {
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
export function movePointerSession(event, ports) {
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
export function endPointerSession(event, cancel, ports) {
  if (!ports.endNavigation(event, cancel)) ports.finish(event, cancel);
}
export function cancelPointerSession(ports) {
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
