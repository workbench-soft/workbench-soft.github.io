import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { ui } from './state-ui.js';
import { newImage, openFile } from './file-import.js';
import { requiredElement } from './dom.js';
import { redo, undo } from './document-restore.js';
import { initializeColorCorrectionPort } from './color-correction-port.js';
import { layerControlState } from './layer-presentation.js';
import { publishFileCommandPort } from '../../../public/paint/modules/file-command-port.js';
import { publishLayerControls } from '../../../public/paint/modules/layer-controls-port.js';

export function initializePublishDocument() {
  ui.fileCommandPort = publishFileCommandPort(
    document,
    {
      newImage,
      openPicker: () => requiredElement('file', HTMLInputElement).click(),
      openFile,
      toggleRecent: recovery.recentPanel.toggle,
      isRecentOpen: recovery.recentPanel.isOpen,
      subscribeRecentOpen: recovery.recentPanel.subscribeOpen,
      download: ui.download,
      undo,
      redo,
    },
    { canUndo: model.history.canUndo, canRedo: model.history.canRedo },
    ui.releaseNativeFileCommands,
  );
  ui.layerControlsPort = publishLayerControls(
    document,
    ui.layerControls,
    layerControlState(),
    ui.releaseNativeLayerControls,
  );
  initializeColorCorrectionPort();
}
