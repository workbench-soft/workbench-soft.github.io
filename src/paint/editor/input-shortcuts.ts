import { inpaint } from './state-inpaint.js';
import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { upscale } from './state-upscale.js';
import { updateGuide } from './tool-palette.js';
import { say } from './tool-settings.js';
import { cancelSmart, smartSelect } from './smart-selection.js';
import { requiredElement } from './dom.js';
import { advancedValue } from './properties.js';
import { wheelNavigation } from './viewport-navigation.js';
import { openFile } from './file-import.js';

export function toggleCloneSampling() {
  input.sampling = !input.sampling;
  updateGuide();
  say(input.sampling ? 'Click or tap the image to set the clone anchor.' : 'Anchor selection cancelled.');
}

export function changeSmartMethod(method: string) {
  if (input.smartPending) cancelSmart();
  else input.smartRecognition.reset();
  say(method === 'ai' ? 'AI mode: click a complex object.' : 'Fast mode: click text, a logo or an illustration.');
}

export function selectSmartCoordinates() {
  const x = requiredElement('smartX', HTMLInputElement);
  const y = requiredElement('smartY', HTMLInputElement);
  if (!x.reportValidity() || !y.reportValidity()) return;
  smartSelect(
    { x: Number(advancedValue('smartX')), y: Number(advancedValue('smartY')) },
    advancedValue('selectionMode'),
  );
}

export function initializeInputShortcuts() {
  surfaces.viewport.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      wheelNavigation(e, performance.now());
    },
    { passive: false },
  );
  surfaces.viewport.addEventListener('dragover', (e) => e.preventDefault());
  surfaces.viewport.addEventListener('drop', (e) => {
    e.preventDefault();
    const file = e.dataTransfer?.files[0];
    if (file) openFile(file, true);
  });
  document.addEventListener('paste', (e) => {
    if (
      ui.exporter.isOpen() ||
      inpaint.aiDialog.open ||
      upscale.upscaleDialog.open ||
      Boolean(document.querySelector('[data-paint-modal]')) ||
      (e.target instanceof Element && e.target.closest('input,textarea,[contenteditable]'))
    )
      return;
    const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/'));
    if (file) {
      e.preventDefault();
      openFile(file, true);
    }
  });
}
