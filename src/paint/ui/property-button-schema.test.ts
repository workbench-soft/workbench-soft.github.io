import { describe, expect, it } from 'vitest';
import { initialPropertyButtons } from '../engine/property-button-schema.js';

describe('Paint property button schema', () => {
  it('keeps initial metadata independent between editor instances', () => {
    const state = initialPropertyButtons();
    state.sample.label = 'Changed';
    expect(initialPropertyButtons().sample.label).toBe('Set anchor');
  });
});
