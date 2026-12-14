import { ui } from './state-ui.js';
import { addManualGuide, clearManualGuides } from './viewport-render.js';
import { selectSmartCoordinates, toggleSourceSampling } from './input-shortcuts.js';
import { saveProject } from './project-save.js';
import { requiredElement } from './dom.js';
import { liftSelection } from './selection-lift.js';
import { editText } from './text-edit.js';
import { openAi } from './inpaint-dialog.js';
import { clearMask } from './selection-state.js';
import { deleteSelection, invert, selectAll } from './selection-commands.js';
import { centerMoveLayer } from './transform-keyboard.js';
import { cancelSmart } from './smart-selection.js';

export function initializePublishProperties() {
  ui.advancedSettingsPort.publish();
  ui.propertyActionsPort.publish({
    addGuide: addManualGuide,
    clearGuides: clearManualGuides,
    sample: toggleSourceSampling,
    smartSelectPoint: selectSmartCoordinates,
    projectSave: saveProject,
    layerImport: () => requiredElement('layerFile', HTMLInputElement).click(),
    projectOpen: () => requiredElement('projectFile', HTMLInputElement).click(),
    liftCopy: () => liftSelection(false),
    liftCut: () => liftSelection(true),
    editText: () => editText(false),
    inpaintOpen: () => openAi(true),
    inpaintClear: () => clearMask(),
    aiFillSelection: () => openAi(),
    all: selectAll,
    invert: invert,
    centerMoveLayer: centerMoveLayer,
    smartCancel: cancelSmart,
    deselect: clearMask,
    clear: deleteSelection,
  });
  ui.propertyPresentation.publish(document);
  ui.editorStatus.publish(document);
}
