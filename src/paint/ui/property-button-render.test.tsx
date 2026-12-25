import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { initialPropertyButtons } from '../engine/property-button-schema.js';
import { PaintProperties } from './PaintProperties';

describe('Paint property buttons in the initial React shell', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(<PaintProperties />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('renders every command exactly once', () => {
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
});
