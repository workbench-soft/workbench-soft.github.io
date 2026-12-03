import { PARTS } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { el, text } from './dom.ts';

export function updateSignalStatus(s: EditorState) {
  const part = s.design.parts.find((p) => p.id === s.selected);
  const signal = part && PARTS[part.kind].signal;
  el('signal-state').hidden = !signal;
  if (part && signal) {
    const active = s.signals.has(part.id);
    const inputs = s.design.links.filter((link) => link.type === 'wire' && link.to === part.id);
    const count = inputs.filter((link) => s.signals.has(link.from)).length;
    const progress =
      signal === 'and'
        ? ' · ' + count + ' / 2 inputs active'
        : signal === 'or'
          ? ' · ' + count + ' / ' + inputs.length + ' inputs active'
          : signal === 'not'
            ? inputs.length
              ? count
                ? ' · input on'
                : ' · input off'
              : ' · connect one input'
            : '';
    text('signal-state', (active ? 'Signal: active' : 'Signal: waiting') + progress);
  }
}
