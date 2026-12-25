import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { advancedFields } from '../engine/advanced-field-schema.js';
import { PaintProperties } from './PaintProperties';

describe('Paint advanced fields in the startup shell', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(<PaintProperties />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('renders each field once', () => {
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    for (const field of advancedFields) {
      expect(ids.filter((id) => id === field.id)).toHaveLength(1);
    }
    expect(advancedFields).toHaveLength(20);
  });
  it('keeps help, limits and font suggestions', () => {
    expect(html).toContain('aria-describedby="smartHelp"');
    expect(html).toContain('max="10000"');
    expect(html).toContain('list="textFonts"');
  });
});
