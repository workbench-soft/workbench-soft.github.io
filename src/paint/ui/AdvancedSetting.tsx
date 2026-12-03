import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { AdvancedField, AdvancedSettingsPort, AdvancedSettingsState } from './advanced-settings-types';

type Props = {
  field: AdvancedField;
  port: AdvancedSettingsPort;
  store: StoreApi<AdvancedSettingsState>;
};

export function AdvancedSetting({ field, port, store }: Props) {
  const { value, disabled, max } = useStore(store, (state) => state[field.id]);
  const props = {
    id: field.id,
    'data-paint-react': '',
    'aria-describedby': field.describedBy,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const input = event.currentTarget;
      port.apply(
        field.id,
        input instanceof HTMLInputElement && input.type === 'checkbox' ? input.checked : input.value,
      );
    },
    disabled,
    required: field.required,
  };
  if (field.kind === 'select')
    return (
      <select {...props} value={String(value)}>
        {field.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  if (field.kind === 'color') return <input {...props} type="color" value={String(value)} />;
  if (field.kind === 'checkbox') return <input {...props} type="checkbox" checked={Boolean(value)} />;
  if (field.kind === 'textarea')
    return <textarea {...props} value={String(value)} rows={field.rows} placeholder={field.placeholder} />;
  if (field.kind === 'number')
    return <input {...props} type="number" value={String(value)} min={field.min} max={max} step={field.step} />;
  return <input {...props} type="text" value={String(value)} list={field.list} />;
}
