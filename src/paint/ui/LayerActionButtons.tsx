import { ArrowDown, ArrowUp, Copy, Layers, Pencil, Plus, Trash2 } from 'lucide-react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { LayerControlsPort, LayerControlsState } from './layer-controls-types';

type Props = { port: LayerControlsPort; store: StoreApi<LayerControlsState> };

const actions = [
  { id: 'layerAdd', label: 'New', title: 'New transparent layer', icon: Plus },
  { id: 'layerDuplicate', label: 'Duplicate', title: 'Duplicate', icon: Copy },
  { id: 'layerRename', label: 'Rename', title: 'Rename', icon: Pencil },
  { id: 'layerDelete', label: 'Delete', title: 'Delete', icon: Trash2, enabled: 'canDelete' },
  {
    id: 'layerMerge',
    label: 'Merge down',
    title: 'Merge with the visible, unlocked normal-blend layer below',
    icon: Layers,
    enabled: 'canMerge',
  },
  { id: 'layerUp', label: '', title: 'Move layer up', icon: ArrowUp, enabled: 'canMoveUp' },
  { id: 'layerDown', label: '', title: 'Move layer down', icon: ArrowDown, enabled: 'canMoveDown' },
] as const;

function ActionButton({ action, port, store }: Props & { action: (typeof actions)[number] }) {
  const enabled = useStore(store, (state) => !('enabled' in action) || state[action.enabled]);
  return (
    <button
      id={action.id}
      type="button"
      data-paint-react=""
      title={action.title}
      aria-label={action.label || action.title}
      disabled={!enabled}
      onClick={() => port.commands.actions[action.id]()}
    >
      <action.icon size={16} aria-hidden="true" />
      {action.label && <span>{action.label}</span>}
    </button>
  );
}

export function LayerActionButtons(props: Props) {
  return actions.map((action) => <ActionButton key={action.id} action={action} {...props} />);
}
