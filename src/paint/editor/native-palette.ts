import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { choose } from './tool-palette.js';
import { openAi } from './inpaint-dialog.js';
import { requiredElement } from './dom.js';
import { openUpscale } from './upscale-dialog.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { newImage, openFile } from './file-import.js';
import { redo, undo } from './document-restore.js';
import { toolShortcuts } from '../../../public/paint/modules/tool-presentation.js';
import { bindToolSettings } from '../../../public/paint/modules/tool-settings-port.js';
import { bindFileCommands } from '../../../public/paint/modules/file-commands.js';

export function activateTool(id: string, focusCanvas: boolean) {
  if (!choose(id)) return;
  if (focusCanvas) surfaces.stage.focus({ preventScroll: true });
  if (id === 'inpaint' && input.selected) openAi(true);
}

export function releaseNativePalette() {
  for (const stop of ui.nativePaletteStops.splice(0)) stop();
  ui.cloneButton = null;
}

export function initializeNativePalette() {
  ui.nativePaletteStops = [];
  for (const b of document.querySelectorAll('[data-tool]')) {
    if (!(b instanceof HTMLButtonElement) || !b.dataset.tool) continue;
    const id = b.dataset.tool;
    const shortcut = Object.entries(toolShortcuts).find(([, tool]) => tool === id)?.[0];
    if (shortcut) b.setAttribute('aria-keyshortcuts', shortcut.toUpperCase());
    const click = (e: MouseEvent) => activateTool(id, e.detail > 0);
    b.addEventListener('click', click);
    ui.nativePaletteStops.push(() => b.removeEventListener('click', click));
  }
  {
    const nativeUpscale = requiredElement('upscale', HTMLButtonElement);
    nativeUpscale.onclick = openUpscale;
    ui.nativePaletteStops.push(() => {
      if (nativeUpscale.onclick === openUpscale) nativeUpscale.onclick = null;
    });
  }
  ui.toolSettingsPort = bindToolSettings(document, refreshCloneIndicators, () => localStorage);
  ui.releaseNativeFileCommands = bindFileCommands(
    {
      newButton: requiredElement('new', HTMLButtonElement),
      openButton: requiredElement('open', HTMLButtonElement),
      fileInput: requiredElement('file', HTMLInputElement),
      exportButton: requiredElement('save', HTMLButtonElement),
      undoButton: requiredElement('undo', HTMLButtonElement),
      redoButton: requiredElement('redo', HTMLButtonElement),
    },
    { newImage, openFile, download: ui.download, undo, redo },
  );
}
