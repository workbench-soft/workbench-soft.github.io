import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { advancedFieldById } from '../../../public/paint/modules/advanced-field-schema.js';
import { AdvancedFieldControl } from './AdvancedFieldControl';
import type { AdvancedSettingsPort, AdvancedSettingsState } from './advanced-settings-types';

type Props = { id: string; port: AdvancedSettingsPort; store: StoreApi<AdvancedSettingsState> };

export function AdvancedSetting({ id, port, store }: Props) {
  const state = useStore(store, (snapshot) => snapshot[id]);
  return <AdvancedFieldControl field={advancedFieldById[id]} state={state} apply={(value) => port.apply(id, value)} />;
}

export function InitialAdvancedSetting({ id }: { id: string }) {
  const field = advancedFieldById[id];
  return <AdvancedFieldControl field={field} state={{ value: field.initial, disabled: false, max: field.max }} />;
}
