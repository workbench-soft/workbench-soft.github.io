import { editorKey } from '../engine/keyboard-commands';
import { canvasKeyCopy } from './canvas-key-copy';
import { createKeyPointer, keyPointerId } from './canvas-key-pointer';
import { centerTarget, isArrow, panIntoView, screenPoint, stepTarget, type Point } from './canvas-key-target';
import { paintLanguage } from './paint-language';
import { awaitEditorPort } from './paint-mount-lifecycle';
import type { ToolPalettePort } from './tool-palette-types';
import type { ViewportPort } from './viewport-types';

// Move and Smart select have keys of their own, and the arrows pan with Hand.
const ownKeys = ['transform', 'smart', 'hand'];

/** Arrows aim a visible target on the canvas. Enter clicks there, or starts and ends a drag. */
export function installCanvasKeys(target: Document) {
  const stage = target.getElementById('stage');
  const viewport = target.getElementById('viewport');
  const image = target.querySelector<HTMLCanvasElement>('#image');
  const cursor = target.getElementById('keyTarget');
  const position = target.getElementById('keyTargetPosition');
  const result = target.getElementById('keyTargetResult');
  if (!stage || !viewport || !image || !cursor || !position || !result) return;
  let point: Point | null = null;
  let space = false;
  let palette: ToolPalettePort | undefined;
  let view: ViewportPort | undefined;
  awaitEditorPort(target, 'tool-palette', (port) => (palette = port));
  awaitEditorPort(target, 'viewport-port', (port) => (view = port));
  position.lang = result.lang = paintLanguage();
  const copy = canvasKeyCopy();
  const pointer = createKeyPointer(stage, viewport, () => show(copy.cancelled, true));

  function show(message: string, completed = false) {
    cursor!.hidden = !point;
    cursor!.toggleAttribute('data-dragging', pointer.dragging());
    if (point) {
      cursor!.style.left = (point.x / image!.width) * 100 + '%';
      cursor!.style.top = (point.y / image!.height) * 100 + '%';
    }
    position!.textContent = completed ? '' : message;
    result!.textContent = completed ? message : '';
  }
  const client = (at: Point) => screenPoint(at, stage.getBoundingClientRect(), image);
  const center = () => centerTarget(viewport.getBoundingClientRect(), stage.getBoundingClientRect(), image);
  function hide() {
    if (point && !pointer.dragging()) {
      point = null;
      show('');
    }
  }
  function send(type: Parameters<typeof pointer.send>[0]) {
    const at = client(point!);
    pointer.send(type, at.x, at.y);
  }
  function aim(key: string, shiftKey: boolean) {
    const zoom = stage!.getBoundingClientRect().width / image!.width;
    const first = !point;
    point = stepTarget(point ?? center(), { key, shiftKey }, zoom, image!);
    send('pointermove');
    const pan = panIntoView(client(point), viewport!.getBoundingClientRect());
    if (pan) view?.commands.pan(pan.x, pan.y);
    show(first ? `${point.x}, ${point.y}. ${copy.ready}` : `${point.x}, ${point.y}`);
  }
  function press() {
    if (!point) {
      // The first Enter only shows where the next one lands.
      point = center();
      return show(`${point.x}, ${point.y}. ${copy.ready}`);
    }
    const ending = pointer.dragging();
    send(ending ? 'pointerup' : 'pointerdown');
    if (ending) return show(copy.ended, true);
    if (pointer.dragging()) return show(copy.started);
    send('pointerup');
  }
  stage.addEventListener('keydown', (event) => {
    if (event.code === 'Space') space = true;
    if (event.target !== stage || space || event.ctrlKey || event.metaKey || event.altKey) return;
    if (ownKeys.includes(palette?.getState().active ?? 'hand')) return;
    // Shift is the fine step here, so it must not lock the direction of the drag.
    if (event.key === 'Shift' && pointer.dragging()) return event.preventDefault();
    const key = editorKey(event);
    if (!isArrow(key) && key !== 'Enter') return;
    event.preventDefault();
    if (isArrow(key)) aim(key, event.shiftKey);
    else if (!event.repeat) press();
  });
  target.addEventListener('keyup', (event) => event.code === 'Space' && (space = false));
  target.defaultView?.addEventListener('blur', () => (space = false));
  stage.addEventListener('blur', () => {
    if (pointer.dragging()) {
      send('pointercancel');
      point = null;
      return show(copy.cancelled, true);
    }
    hide();
  });
  viewport.addEventListener('pointerdown', (event) => event.pointerId !== keyPointerId && hide());
}
