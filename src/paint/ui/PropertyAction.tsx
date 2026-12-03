import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { PropertyActionsPort, PropertyActionsState } from './property-actions-types';

type Props = {
  id: string;
  port: PropertyActionsPort;
  store: StoreApi<PropertyActionsState>;
};

export function PropertyAction({ id, port, store }: Props) {
  const state = useStore(store, (value) => value[id]);
  return (
    <button
      id={id}
      type="button"
      data-paint-react=""
      title={state.title || undefined}
      hidden={state.hidden}
      disabled={state.disabled}
      aria-pressed={state.pressed}
      onClick={() => port.commands[id]()}
    >
      {state.label}
    </button>
  );
}
