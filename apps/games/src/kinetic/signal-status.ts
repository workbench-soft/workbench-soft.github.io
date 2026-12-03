import { PARTS } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { el, text } from './dom.ts';

export function updateSignalStatus(s: EditorState) {
  const part = s.design.parts.find((p) => p.id === s.selected);
  const signal = part && PARTS[part.kind].signal;
  el('signal-state').hidden = !signal;
  if (part && signal) text('signal-state', s.signals.has(part.id) ? 'Signal: active' : 'Signal: waiting');
}
