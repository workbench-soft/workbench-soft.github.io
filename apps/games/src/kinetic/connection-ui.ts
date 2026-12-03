import { PARTS } from '../shared/machine.ts';
import { canConnect, makeConnection } from '../shared/machine-wires.ts';
import { wireBudget, transmissionBudget } from '../shared/machine-inventory.ts';
import { isTransmission, validSpacing } from '../shared/machine-transmission-rules.ts';
import type { EditorState } from './state.ts';
import { el, text } from './dom.ts';

export function updateConnectionControls(s: EditorState) {
  const p = s.design.parts.find((part) => part.id === s.selected);
  const first = s.design.parts.find((part) => part.id === s.firstLink);
  const enabled = s.connected && !s.running && s.member?.role !== 'viewer';
  const available = enabled && canConnect(s.design.links, s.level);
  const compatible =
    !!p && (!first || p.id === first.id || !!makeConnection(first, p, s.design.links, s.level, 'preview'));
  el<HTMLButtonElement>('link').disabled = !available;
  const connect = el<HTMLButtonElement>('connect-selected');
  connect.disabled = !enabled || (!available && p?.id !== first?.id) || !compatible;
  text(
    'connect-selected',
    first ? (p?.id === first.id ? 'Cancel connection' : 'Connect to first part') : 'Connect selected part',
  );
  text('connection-status', first ? 'First: ' + PARTS[first.kind].name + '. Choose a compatible second part.' : '');
  el('connection-status').hidden = !first;
  text('wire-count', s.design.links.filter((l) => l.type === 'wire').length + ' / ' + wireBudget(s.level));
  const transmissions = s.design.links.filter(isTransmission);
  text('transmission-count', transmissions.length + ' / ' + transmissionBudget(s.level));
  const invalid = transmissions.some((link) => {
    const a = s.design.parts.find((part) => part.id === link.from);
    const b = s.design.parts.find((part) => part.id === link.to);
    return !a || !b || !validSpacing(a, b);
  });
  el('transmission-warning').hidden = !invalid;
  el<HTMLButtonElement>('disconnect-selected').disabled =
    !enabled || !p || !s.design.links.some((l) => l.from === p.id || l.to === p.id);
}
