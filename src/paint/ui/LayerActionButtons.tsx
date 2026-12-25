import { ArrowDown, ArrowUp, Copy, Layers, Pencil, Plus, Trash2 } from 'lucide-react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { LayerControlsPort, LayerControlsState } from './layer-controls-types';
import { translate } from './translate';

type Props = { port: LayerControlsPort; store: StoreApi<LayerControlsState> };

const actions = [
  { id: 'layerAdd', label: 'New', title: 'New transparent layer', icon: Plus, enabled: 'canAdd', initial: true },
  { id: 'layerDuplicate', label: 'Duplicate', title: 'Duplicate', icon: Copy, enabled: 'canDuplicate', initial: true },
  { id: 'layerRename', label: 'Rename', title: 'Rename', icon: Pencil, enabled: 'canRename', initial: true },
  { id: 'layerDelete', label: 'Delete', title: 'Delete', icon: Trash2, enabled: 'canDelete' },
  {
    id: 'layerMerge',
    label: 'Merge down',
    title: 'Merge visible, unlocked normal-blend layers with no off-canvas content',
    icon: Layers,
    enabled: 'canMerge',
  },
  { id: 'layerUp', label: '', title: 'Move layer up', icon: ArrowUp, enabled: 'canMoveUp' },
  { id: 'layerDown', label: '', title: 'Move layer down', icon: ArrowDown, enabled: 'canMoveDown' },
] as const;

type Action = (typeof actions)[number];

function LayerButton({ action, enabled, run }: { action: Action; enabled: boolean; run?: () => void }) {
  const label = translate(action.label).text;
  const title = translate(action.title).text;
  return (
    <button
      id={action.id}
      type="button"
      data-paint-react={run ? '' : undefined}
      title={title}
      aria-label={label || title}
      disabled={!enabled}
      onClick={run}
    >
      <action.icon size={16} aria-hidden="true" />
      {label && <span>{label}</span>}
    </button>
  );
}

function ActionButton({ action, port, store }: Props & { action: Action }) {
  const enabled = useStore(store, (state) => state[action.enabled] ?? ('initial' in action && action.initial));
  return <LayerButton action={action} enabled={enabled} run={port.commands.actions[action.id]} />;
}

export function InitialLayerActions() {
  return actions.map((action) => (
    <LayerButton key={action.id} action={action} enabled={'initial' in action && action.initial} />
  ));
}

export function LayerActionButtons(props: Props) {
  return actions.map((action) => <ActionButton key={action.id} action={action} {...props} />);
}
