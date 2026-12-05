import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { initialPropertyButtons } from '../../../public/paint/modules/property-button-schema.js';
import { PaintProperties } from './PaintProperties';
import { renderDocument } from '../accessibility-fixture';

describe('Paint property button schema', () => {
  it('is accessible', async () => {
    const document = renderDocument(renderToStaticMarkup(<PaintProperties />));
    await expect(document.body).toBeAccessible();
  });

  it('renders every command exactly once in the initial React shell', () => {
    const html = renderToStaticMarkup(<PaintProperties />);
    const buttons = initialPropertyButtons();
    expect(Object.keys(buttons)).toHaveLength(19);
    for (const [id, state] of Object.entries(buttons)) {
      const matches = [...html.matchAll(new RegExp('<button[^>]*id="' + id + '"[^>]*>(.*?)</button>', 'g'))];
      expect(matches).toHaveLength(1);
      expect(matches[0][1]).toBe(state.label);
      expect(matches[0][0].includes('disabled=""')).toBe(state.disabled);
      expect(matches[0][0].includes('hidden=""')).toBe(state.hidden);
    }
  });

  it('keeps initial metadata independent between editor instances', () => {
    const state = initialPropertyButtons();
    state.sample.label = 'Changed';
    expect(initialPropertyButtons().sample.label).toBe('Set clone source');
  });
});
