import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { advancedFields, initialAdvancedState } from '../../../public/paint/modules/advanced-field-schema.js';
import { PaintProperties } from './PaintProperties';
import { renderDocument } from '../accessibility-fixture';

describe('Paint advanced field schema', () => {
  it('is accessible', async () => {
    const document = renderDocument(renderToStaticMarkup(<PaintProperties />));
    await expect(document.body).toBeAccessible();
  });

  it('renders each field once in the compiled startup shell', () => {
    const html = renderToStaticMarkup(<PaintProperties />);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    for (const field of advancedFields) {
      expect(ids.filter((id) => id === field.id)).toHaveLength(1);
    }
    expect(advancedFields).toHaveLength(19);
    expect(advancedFields.find((field) => field.id === 'selectionFeather')).toMatchObject({
      kind: 'number',
      initial: '0',
      min: '0',
      max: '64',
      step: '1',
    });
    expect(html).toContain('aria-describedby="smartHelp"');
    expect(html).toContain('max="10000"');
    expect(html).toContain('list="textFonts"');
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
