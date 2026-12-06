import { input } from './state-input.js';
import { ui } from './state-ui.js';
import { view } from './state-view.js';
import { actualSize, fit, setZoom } from './viewport-navigation.js';
import { requiredElement } from './dom.js';

export function fitViewport() {
  if (!input.gesture && !input.touches.size) fit();
}

export function zoomOut() {
  if (!input.touches.size) setZoom(view.zoom / 1.25);
}

export function zoomIn() {
  if (!input.touches.size) setZoom(view.zoom * 1.25);
}

export function releaseNativeViewport() {
  for (const stop of ui.nativeViewportStops.splice(0)) stop();
}

export function updateWheelMode() {
  ui.viewportCommandPort?.setView(view.zoom, view.wheelMode);
  if (ui.viewportCommandPort?.isReactOwned()) return;
  const wheelMode = requiredElement('wheelMode', HTMLButtonElement);
  wheelMode.textContent = view.wheelMode === 'zoom' ? 'Wheel: Zoom' : 'Wheel: Pan';
  wheelMode.setAttribute('aria-label', wheelMode.textContent + '. Click to change mode.');
  wheelMode.title =
    view.wheelMode === 'zoom'
      ? 'Mouse wheel zooms. Click for trackpad-style scrolling.'
      : 'Scroll to pan; Ctrl/Command + scroll zooms. Click for mouse wheel zoom.';
}

export function toggleWheelMode() {
  view.wheelMode = view.wheelMode === 'zoom' ? 'pan' : 'zoom';
  view.wheelAxis = null;
  view.lastWheelAt = -Infinity;
  try {
    localStorage.setItem('paint-wheel-mode', view.wheelMode);
  } catch {
    // Preference is still applied for this session.
  }
  updateWheelMode();
}

export function initializeViewportControls() {
  requiredElement('fit', HTMLButtonElement).title = 'Fit canvas to workspace';
  ui.nativeViewportStops = [];
  for (const [id, run] of Object.entries({
    fit: fitViewport,
    minus: zoomOut,
    plus: zoomIn,
    zoom: actualSize,
    wheelMode: toggleWheelMode,
  })) {
    const button = requiredElement(id, HTMLButtonElement);
    button.onclick = run;
    ui.nativeViewportStops.push(() => {
      if (button.onclick === run) button.onclick = null;
    });
  }
  updateWheelMode();
}
