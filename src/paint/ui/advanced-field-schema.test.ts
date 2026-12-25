import { describe, expect, it } from 'vitest';
import { advancedFields, initialAdvancedState } from '../engine/advanced-field-schema.js';

describe('Paint advanced field schema', () => {
  it('describes the feather field', () => {
    expect(advancedFields.find((field) => field.id === 'selectionFeather')).toMatchObject({
      kind: 'number',
      initial: '0',
      min: '0',
      max: '64',
      step: '1',
    });
  });

  it('creates independent initial state without a DOM', () => {
    const state = initialAdvancedState();
    expect(state.moveAutoSelect.value).toBe(true);
    expect(state.smartMethod.value).toBe('fast');
    expect(state.textContent.value).toBe('');
    expect(state.selectionFeather.value).toBe('0');
    state.smartMethod.value = 'ai';
    expect(initialAdvancedState().smartMethod.value).toBe('fast');
    for (const field of advancedFields.filter((item) => item.kind === 'select')) {
      expect(field.options.map((option) => option.value)).toContain(field.initial);
    }
  });
});
