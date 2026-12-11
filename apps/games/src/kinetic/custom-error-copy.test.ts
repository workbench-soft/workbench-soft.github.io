import { describe, expect, it } from 'vitest';
import { customError, CUSTOM_ERROR_CODES } from '../shared/machine-custom-error.ts';
import { objectiveError } from '../shared/machine-custom-goals.ts';
import { customErrorText } from './custom-error-copy.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';

describe('customErrorText', () => {
  it('maps every custom error code to text in each language', () => {
    for (const lang of KINETIC_LANGS)
      for (const code of CUSTOM_ERROR_CODES) {
        const text = customErrorText(customError(code), lang);
        expect(text).not.toContain('custom-error');
        expect(text.trim()).not.toBe('');
      }
    expect(customErrorText(customError('duration'), 'en')).toBe(
      'Choose a mission duration from 1 to 15 whole seconds.',
    );
    expect(customErrorText(customError('duration'), 'ru')).toBe(
      'Выберите длительность миссии от 1 до 15 целых секунд.',
    );
  });

  it('maps objective codes and keeps other text', () => {
    expect(customErrorText(objectiveError('limit'), 'en')).toBe('Choose at most three additional objectives.');
    expect(customErrorText(Error('Use only one rope per anchor before running.'), 'en')).toBe(
      'Use only one rope per anchor before running.',
    );
  });

  it('gives a generic line for values that are not errors', () => {
    expect(customErrorText('boom', 'de')).toBe('Etwas ist schiefgelaufen. Versuch es noch einmal.');
    expect(customErrorText(Error(''), 'en')).toBe('Something went wrong. Try again.');
  });
});
