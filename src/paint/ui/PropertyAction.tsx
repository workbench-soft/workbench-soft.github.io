import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { initialPropertyButtons } from '../../../public/paint/modules/property-button-schema.js';
import type { PropertyActionsPort, PropertyActionsState, PropertyButtonState } from './property-actions-types';

type Props = {
  id: string;
  port: PropertyActionsPort;
  store: StoreApi<PropertyActionsState>;
  // Replaces the engine command when React owns the control it opens.
  run?: () => void;
};

function PropertyButton({ id, state, run }: { id: string; state: PropertyButtonState; run?: () => void }) {
  return (
    <button
      id={id}
      type="button"
      data-paint-react={run ? '' : undefined}
      title={state.title || undefined}
      hidden={state.hidden}
      disabled={state.disabled}
      aria-pressed={state.pressed}
      onClick={run}
    >
      {state.label}
    </button>
  );
}

const initial = initialPropertyButtons();

export function InitialPropertyAction({ id }: { id: keyof typeof initial }) {
  return <PropertyButton id={id} state={initial[id]} />;
}

export function PropertyAction({ id, port, store, run = () => port.commands[id]() }: Props) {
  const state = useStore(store, (value) => value[id]);
  return <PropertyButton id={id} state={state} run={run} />;
}
