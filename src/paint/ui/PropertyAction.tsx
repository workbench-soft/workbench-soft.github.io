import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { initialPropertyButtons } from '../../../public/paint/modules/property-button-schema.js';
import type {
  PropertyActionId,
  PropertyActionsPort,
  PropertyActionsState,
  PropertyButtonState,
} from './property-actions-types';
import { translate } from './translate';

type Props = {
  id: PropertyActionId;
  port: PropertyActionsPort;
  store: StoreApi<PropertyActionsState>;
  // Replaces the engine command when React owns the control it opens.
  run?: () => unknown;
};

function PropertyButton({ id, state, run }: { id: string; state: PropertyButtonState; run?: () => unknown }) {
  return (
    <button
      id={id}
      type="button"
      data-paint-react={run ? '' : undefined}
      title={translate(state.title ?? '').text || undefined}
      hidden={state.hidden}
      disabled={state.disabled}
      aria-pressed={state.pressed}
      onClick={run}
    >
      {translate(state.label).text}
    </button>
  );
}

const initial = initialPropertyButtons();

export function InitialPropertyAction({ id }: { id: PropertyActionId }) {
  return <PropertyButton id={id} state={initial[id]} />;
}

export function PropertyAction({ id, port, store, run = () => port.commands[id]() }: Props) {
  const state = useStore(store, (value) => value[id]);
  return <PropertyButton id={id} state={state} run={run} />;
}
