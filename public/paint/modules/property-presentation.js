// Generated from src/paint/engine/property-presentation.ts. Do not edit directly.
import { registerPaintPort } from './paint-port-registry.js';
import { toolNames, toolGuide } from './tool-presentation.js';
import { modifierHints } from './modifier-hints.js';
import { isRetouchKind } from './retouch-stroke.js';
export function toolOptionVisibility(tool, selection) {
  const retouch = isRetouchKind(tool);
  const drawing = !selection && !['wand', 'hand', 'smart', 'transform', 'eyedropper'].includes(tool);
  return {
    colorOption: !drawing || retouch || ['clone', 'eraser', 'inpaint'].includes(tool),
    sizeOption: !drawing || tool === 'fill',
    opacityOption: !drawing || retouch || tool === 'inpaint',
    strengthOption: !retouch,
    inpaintOptions: tool !== 'inpaint',
    textOptions: tool !== 'text',
    selectionModeOption: !selection && !['wand', 'smart'].includes(tool),
    selectionFeatherOption: !selection && !['wand', 'smart'].includes(tool),
    smartControls: tool !== 'smart',
    moveAutoSelectOption: tool !== 'transform',
    featherOption: tool !== 'clone' && !retouch,
    brushFeatherOption: tool !== 'brush',
    toleranceOption: !['wand', 'fill'].includes(tool),
    contiguousOption: !['wand', 'fill'].includes(tool),
    filledOption: !['rect', 'ellipse'].includes(tool),
  };
}
export function createPropertyPresentation(render) {
  const listeners = new Set();
  let state = {
    tool: '',
    name: 'Brush',
    guide: '',
    hidden: { liftColorOption: true },
    cloneMessage: '',
    hints: [],
    modifiers: { shift: false, alt: false, command: false, space: false },
    smartProgress: 'Ready',
  };
  function update(patch) {
    if (Object.keys(patch).every((key) => state[key] === patch[key])) return;
    const previous = state;
    state = { ...state, ...patch };
    if (!listeners.size) render(state, previous);
    for (const listener of listeners) listener();
  }
  const port = {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return {
    ...port,
    setTool(tool, selection, shape, altKey, commandKey, sampling, source) {
      const cloneMessage = sampling
        ? 'Sampling mode · click the source on the image'
        : source
          ? 'Source set · drag to clone, or sample again'
          : 'No source yet · sample a point first';
      if (state.tool === tool) return update({ cloneMessage });
      update({
        tool,
        name: toolNames[tool],
        guide: toolGuide(tool, selection, shape),
        hidden: { ...state.hidden, ...toolOptionVisibility(tool, selection) },
        cloneMessage,
        hints: modifierHints(tool, altKey, commandKey, selection),
      });
    },
    setModifiers(modifiers) {
      if (Object.keys(modifiers).every((key) => state.modifiers[key] === modifiers[key])) return;
      update({ modifiers });
    },
    setLiftFill(enabled) {
      if (state.hidden.liftColorOption === !enabled) return;
      update({ hidden: { ...state.hidden, liftColorOption: !enabled } });
    },
    setSmartProgress(smartProgress) {
      update({ smartProgress });
    },
    publish(target) {
      registerPaintPort(target, 'property-presentation', port);
    },
  };
}
