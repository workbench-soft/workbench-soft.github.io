import { surfaces } from './state-surfaces.js';
import { requiredElement } from './dom.js';
import { dropImages } from './file-drop.js';

let hint: HTMLButtonElement | undefined;

export function showPhotoDropZone(visible: boolean) {
  if (!hint || hint.hidden === !visible) return;
  hint.hidden = !visible;
  if (!visible && document.activeElement === hint) surfaces.stage.focus({ preventScroll: true });
}

export function initializePhotoDropZone(canDrop: () => boolean) {
  const { viewport, stage } = surfaces;
  if (hint) return;
  const button = document.createElement('button');
  hint = button;
  button.id = 'photoDropZone';
  button.type = 'button';
  button.dataset.wbsTheme = 'dark';
  button.hidden = true;
  button.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg><span><strong>Drop images here</strong><small>or choose a photo</small></span>';
  const feedback = document.createElement('div');
  feedback.id = 'photoDropFeedback';
  feedback.dataset.wbsTheme = 'dark';
  feedback.hidden = true;
  feedback.setAttribute('aria-hidden', 'true');
  feedback.textContent = 'Drop images here';
  viewport.append(button, feedback);
  // The button is not a drawing or pan target, even on a touch device.
  for (const type of ['pointerdown', 'pointerup', 'pointercancel'])
    button.addEventListener(type, (event) => event.stopPropagation());
  button.addEventListener('click', () => requiredElement('file', HTMLInputElement).click());
  button.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    showPhotoDropZone(false);
  });
  stage.addEventListener('pointerdown', () => showPhotoDropZone(false), true);
  const clear = () => {
    feedback.hidden = true;
  };
  viewport.addEventListener('dragover', (event) => {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    const allowed = canDrop();
    event.dataTransfer.dropEffect = allowed ? 'copy' : 'none';
    feedback.hidden = !allowed;
  });
  viewport.addEventListener('dragleave', (event) => {
    if (!(event.relatedTarget instanceof Node) || !viewport.contains(event.relatedTarget)) clear();
  });
  viewport.addEventListener('drop', (event) => {
    clear();
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    if (canDrop()) void dropImages([...event.dataTransfer.files]);
  });
  document.addEventListener('dragover', (event) => {
    if (!(event.target instanceof Node) || !viewport.contains(event.target)) clear();
  });
  document.addEventListener('drop', clear, true);
  document.addEventListener('dragend', clear);
  window.addEventListener('blur', clear);
}
