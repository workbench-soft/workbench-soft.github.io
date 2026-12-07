import { canConnect } from '../shared/machine-wires.ts';
import type { EditorState } from './state.ts';
import { portUnavailable, type ConnectionState } from './port-authoring-availability.ts';
import type { SaveStatus } from './save-status.ts';

type State = ConnectionState & Pick<EditorState, 'tool' | 'placement'>;

export function quickConnectionModel(s: State, status?: SaveStatus) {
  const active = s.tool === 'link' && !s.placement;
  const visible = !s.placement && (active || s.design.parts.length >= 2);
  const budgetReason = canConnect(s.design.links, s.level) ? '' : 'All connector allowances are used.';
  const reason = visible && !active ? portUnavailable(s, status) || budgetReason : '';
  return { visible, active, reason };
}

export type QuickConnectionModel = ReturnType<typeof quickConnectionModel>;
