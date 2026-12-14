import type { PropertyPresentationState } from './property-presentation-types.js';

// Native rendering is isolated from the drawing engine until the full React panel owns this view.
export function renderNativePropertyPresentation(
  target: Document,
  state: PropertyPresentationState,
  previous: PropertyPresentationState,
) {
  const $ = (id: string) => target.getElementById(id)!;
  if (state.name !== previous.name) $('toolName').textContent = state.name;
  if (state.guide !== previous.guide) $('toolGuide').textContent = state.guide;
  if (state.tool !== previous.tool) $('cloneState').hidden = !['clone', 'healing'].includes(state.tool);
  if (state.cloneMessage !== previous.cloneMessage) $('cloneState').textContent = state.cloneMessage;
  if (state.smartProgress !== previous.smartProgress) $('smartProgress').textContent = state.smartProgress;
  if (state.hidden !== previous.hidden) {
    for (const [id, hidden] of Object.entries(state.hidden)) {
      if (hidden !== previous.hidden[id]) $(id).hidden = hidden;
    }
  }
  const container = $('modifierHints');
  if (state.hints !== previous.hints) {
    const hints = state.hints.map(([modifier, key, label]) => {
      const hint = target.createElement('span');
      hint.dataset.modifier = modifier;
      const kbd = target.createElement('kbd');
      kbd.textContent = key;
      hint.append(kbd, target.createTextNode(label));
      return hint;
    });
    container.replaceChildren(...hints);
  }
  if (state.hints !== previous.hints || state.modifiers !== previous.modifiers) {
    for (const hint of container.children)
      (hint as HTMLElement).dataset.active = String(state.modifiers[(hint as HTMLElement).dataset.modifier!]);
  }
}
