import type { ClientPoint } from './types.js';
import { input } from './state-input.js';
import { view } from './state-view.js';
import { localPoint } from './viewport-render.js';
import { setZoom } from './viewport-navigation.js';
import { planWheelNavigation } from '../engine/wheel-navigation.js';

export type ViewportWheelEvent = ClientPoint & Parameters<typeof planWheelNavigation>[0];

export function wheelNavigation(event: ViewportWheelEvent, now: number) {
  if (input.gesture || input.touches.size) return;
  input.clonePointer = { clientX: event.clientX, clientY: event.clientY };
  input.hoverLock.axis = null;
  const { state, action } = planWheelNavigation(
    event,
    now,
    { lastAt: view.lastWheelAt, axis: view.wheelAxis ?? 'zoom' },
    { viewportHeight: view.viewportHeight, mode: view.wheelMode, zoom: view.zoom },
  );
  view.lastWheelAt = state.lastAt;
  view.wheelAxis = state.axis;
  if (action.kind === 'pan') view.viewportMotion.scroll(action.x, action.y);
  else setZoom(action.zoom, localPoint(event));
}
