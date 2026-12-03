export const propertyActionIds = [
  'addGuide',
  'clearGuides',
  'liftCopy',
  'liftCut',
  'editText',
  'all',
  'invert',
  'deselect',
  'clear',
  'aiFillSelection',
  'inpaintOpen',
  'inpaintClear',
  'centerMoveLayer',
  'smartCancel',
  'smartSelectPoint',
  'sample',
  'resetOriginal',
  'layerImport',
  'projectSave',
  'projectOpen',
];

export function applyPropertyButton(button, patch) {
  if ('disabled' in patch) button.disabled = patch.disabled;
  if ('title' in patch) button.title = patch.title;
  if ('hidden' in patch) button.hidden = patch.hidden;
  if ('label' in patch) button.textContent = patch.label;
  if ('pressed' in patch) button.setAttribute('aria-pressed', String(patch.pressed));
}

export function bindPropertyActions(target) {
  const commands = {};
  const state = {};
  const listeners = new Set();
  for (const id of propertyActionIds) {
    const button = target.getElementById(id);
    commands[id] = button.onclick;
    const pressed = button.getAttribute('aria-pressed');
    state[id] = {
      label: button.textContent,
      title: button.title,
      disabled: button.disabled,
      hidden: button.hidden,
      ...(pressed === null ? {} : { pressed: pressed === 'true' }),
    };
  }
  const port = {
    commands,
    getState: () => ({ ...state }),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  target.addEventListener('paint:request-property-actions', (event) => event.detail?.(port));
  target.dispatchEvent(new Event('paint:property-actions-ready'));
  return {
    update(id, patch) {
      const current = state[id];
      if (Object.keys(patch).every((key) => patch[key] === current[key])) return;
      state[id] = { ...current, ...patch };
      const button = target.getElementById(id);
      if (!button.hasAttribute('data-paint-react')) applyPropertyButton(button, patch);
      for (const listener of listeners) listener(id, state[id]);
    },
  };
}
