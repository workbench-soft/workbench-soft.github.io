import { gestureStartRoute, shouldStartPan } from './gesture-start-routing.js';
import type { GestureStartInput, GestureStartPorts } from './gesture-input-start-types.js';

export function beginEditorGesture<E extends GestureStartInput, Target, Axis>(
  event: E,
  ports: GestureStartPorts<E, Target, Axis>,
) {
  const initial = ports.read();
  if (initial.busy || initial.loading || (event.button !== 0 && event.button !== 1)) return;
  ports.settle();
  ports.flushView();
  ports.track(event);
  ports.focus();
  const raw = ports.point(event);
  const originalTarget = ports.target(event);
  const state = ports.read();
  if (shouldStartPan(state.tool, state.space, event.button, ports.inside(originalTarget))) {
    event.preventDefault();
    ports.beginPan();
    ports.setPan({ kind: 'pan', x: event.clientX, y: event.clientY, pointerId: event.pointerId });
    ports.refreshPointer();
    ports.captureViewport(event.pointerId);
    return;
  }
  const hover = ports.hover();
  const point = hover ?? raw;
  const target = hover ? (ports.hitTarget(event, point, raw) ?? ports.stage()) : originalTarget;
  if (hover && !ports.inside(target)) return;
  const { handle, corner } = ports.corner(target);
  const route = gestureStartRoute({ ...ports.read(), button: event.button, handle, canEdit: ports.canEdit });
  if (route === 'inpaint') {
    ports.mask(event, point, corner);
    return;
  }
  if (route === 'resize') {
    ports.invalidateSmart();
    if (ports.smartPending()) ports.finishSmart('Recognition cancelled.');
    ports.resize(event, point, corner);
    return;
  }
  if (route === 'point' || route === 'text') {
    if (route === 'point') ports.pointTool(point);
    else ports.text(point);
    return;
  }
  if (route === 'sample') {
    ports.sample(point);
    ports.guide();
    ports.say(
      state.tool === 'healing'
        ? 'Healing source set. Drag to heal from the sampled texture.'
        : 'Clone source set. Drag to copy from the sampled area.',
    );
    ports.overlay();
    return;
  }
  if (route === 'transform') {
    ports.transform(event, point, target);
    const gesture = ports.currentTransform();
    if (gesture && gesture.handle !== undefined && gesture.handle < 0 && hover) gesture.axis = ports.axis();
    return;
  }
  if (route === 'smart' || route === 'wand') {
    ports[route](point, ports.maskMode(event));
    return;
  }
  if (route === 'missing-source' || route === 'locked') {
    ports.say(
      route === 'missing-source'
        ? state.tool === 'healing'
          ? 'Alt/Option + click or use Set source to choose the healing source first.'
          : 'Alt/Option + click or use Set anchor to choose the clone source first.'
        : 'Select a visible, unlocked layer to edit.',
    );
    return;
  }
  ports.drawing(point, event, hover ? ports.axis() : null, ports.maskMode(event));
}
