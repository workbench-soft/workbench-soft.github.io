import type { AdvancedField } from './advanced-settings-types';

export function describeAdvancedField(
  input: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
): AdvancedField {
  const base = {
    id: input.id,
    describedBy: input.getAttribute('aria-describedby') ?? undefined,
    options: [],
    required: input.required,
  };
  if (input instanceof HTMLSelectElement)
    return {
      ...base,
      kind: 'select',
      options: Array.from(input.options, (option) => ({ value: option.value, label: option.text })),
    };
  if (input instanceof HTMLTextAreaElement)
    return { ...base, kind: 'textarea', placeholder: input.placeholder, rows: input.rows };
  if (input.type === 'color') return { ...base, kind: 'color' };
  if (input.type === 'checkbox') return { ...base, kind: 'checkbox' };
  if (input.type === 'number') return { ...base, kind: 'number', min: input.min, max: input.max, step: input.step };
  return { ...base, kind: 'text', list: input.getAttribute('list') ?? undefined };
}
