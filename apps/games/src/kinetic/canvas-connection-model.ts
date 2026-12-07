import { canConnect } from '../shared/machine-wires.ts';
import type { EditorState } from './state.ts';
import { portUnavailable, type ConnectionState } from './port-authoring-availability.ts';
import { selectionCount } from './selection-state.ts';
import type { SaveStatus } from './save-status.ts';

type State = ConnectionState & Pick<EditorState, 'placement'>;

export function canvasConnectionModel(s: State, status?: SaveStatus) {
  const source = s.design.parts.find((part) => part.id === s.firstLink);
  const part = source ?? s.design.parts.find((item) => item.id === s.selected);
  const visible = !!part && !s.placement && selectionCount(s) <= 1;
  const reason = !visible
    ? ''
    : portUnavailable(s, status) ||
      (s.design.parts.length < 2
        ? 'Add another part before connecting.'
        : !canConnect(s.design.links, s.level)
          ? 'All connector allowances are used.'
          : '');
  return {
    visible,
    sourceId: part?.id ?? '',
    started: !!source,
    reason,
  };
}

export type CanvasConnectionModel = ReturnType<typeof canvasConnectionModel>;
