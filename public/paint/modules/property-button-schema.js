/** @typedef {{label: string, title?: string, disabled: boolean, hidden: boolean, pressed?: boolean}} PropertyButtonState */

/** @returns {PropertyButtonState} */
function button(label, options = {}) {
  return { label, disabled: false, hidden: false, ...options };
}

export function initialPropertyButtons() {
  return {
    addGuide: button('Add guide'),
    clearGuides: button('Clear guides'),
    liftCopy: button('Copy selection to layer'),
    liftCut: button('Move selection to layer'),
    editText: button('Edit text layer', { disabled: true }),
    all: button('Select all'),
    invert: button('Invert'),
    deselect: button('Deselect'),
    clear: button('Delete selection'),
    aiFillSelection: button('Inpaint selection'),
    inpaintOpen: button('Edit prompt / generate'),
    inpaintClear: button('Clear mask'),
    centerMoveLayer: button('Center layer on canvas', { hidden: true }),
    smartCancel: button('Cancel recognition', { disabled: true }),
    smartSelectPoint: button('Select at coordinates'),
    sample: button('Set anchor', { hidden: true, title: 'Choose a clone source on the image' }),
    layerImport: button('Import layer'),
    projectSave: button('Save project'),
    projectOpen: button('Open project'),
  };
}
