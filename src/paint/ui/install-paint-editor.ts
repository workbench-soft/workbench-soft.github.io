import { installFileToolbar } from './mount-file-toolbar';
import { installViewportControls } from './mount-viewport-controls';
import { installSidebar } from './mount-sidebar';
import { installToolPalette } from './mount-tool-palette';
import { installEditorDialogs } from './mount-editor-dialogs';
import { installExportDialog } from './mount-export-dialog';
import { installUpscaleDialog } from './mount-upscale-dialog';
import { installRecentDialog } from './mount-recent-dialog';
import { installInpaintDialog } from './mount-inpaint-dialog';
import { installKeepFocus } from './keep-focus';
import { initializeFocusParity } from '../editor/focus-parity';
import { initializeNativeSelection } from '../editor/native-selection';
import { initializeViewportClickGuard } from '../editor/viewport-click-guard';
import { installCanvasKeys } from './install-canvas-keys';
import { installSharedRooms } from '../collaboration/install-shared-rooms';
import { installShellText } from './shell-text';
import { loadUiText, uiLanguage } from './ui-text';

const installed = new WeakSet<Document>();

// Shared startup for the public and local compiled shell; individual Radix roots remain stable.
export function installPaintEditor() {
  if (installed.has(document)) return;
  installed.add(document);
  installSharedRooms(document);
  void loadUiText().then(installParts);
}

// Each part draws once, so the texts have to be there first.
function installParts() {
  document.documentElement.lang = uiLanguage();
  installShellText(document, window);
  installInpaintDialog();
  installRecentDialog();
  installUpscaleDialog();
  installExportDialog();
  installEditorDialogs();
  installToolPalette();
  installSidebar();
  installFileToolbar();
  installViewportControls();
  installKeepFocus(document);
  const viewport = document.getElementById('viewport')!;
  initializeViewportClickGuard(viewport, document.getElementById('stage')!);
  initializeFocusParity(document);
  initializeNativeSelection(viewport);
  installCanvasKeys(document);
}
