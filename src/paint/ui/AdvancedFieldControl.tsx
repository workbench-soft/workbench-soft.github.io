import type { ChangeEvent } from 'react';
import type { AdvancedField, AdvancedFieldState } from './advanced-settings-types';
import { optionLabel } from './retouch-copy';
import { translate } from './translate';

type Props = {
  field: AdvancedField;
  state: AdvancedFieldState;
  apply?: (value: string | boolean) => void;
};

export function AdvancedFieldControl({ field, state, apply }: Props) {
  const { value, disabled, max } = state;
  const props = {
    id: field.id,
    'data-paint-react': apply ? '' : undefined,
    'aria-describedby': field.describedBy,
    onChange: apply
      ? (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
          const input = event.currentTarget;
          apply(input instanceof HTMLInputElement && input.type === 'checkbox' ? input.checked : input.value);
        }
      : undefined,
    disabled,
    required: field.required,
  };
  const text = apply ? { value: String(value) } : { defaultValue: String(value) };
  if (field.kind === 'select')
    return (
      <select {...props} {...text}>
        {field.options.map((option) => (
          <option key={option.value} value={option.value}>
            {optionLabel(field.id, option)}
          </option>
        ))}
      </select>
    );
  if (field.kind === 'color') return <input {...props} type="color" {...text} />;
  if (field.kind === 'checkbox')
    return (
      <input
        {...props}
        type="checkbox"
        {...(apply ? { checked: Boolean(value) } : { defaultChecked: Boolean(value) })}
      />
    );
  if (field.kind === 'textarea')
    return <textarea {...props} {...text} rows={field.rows} placeholder={translate(field.placeholder ?? '').text} />;
  if (field.kind === 'number')
    return <input {...props} type="number" {...text} min={field.min} max={max} step={field.step} />;
  return <input {...props} type="text" {...text} list={field.list} />;
}
