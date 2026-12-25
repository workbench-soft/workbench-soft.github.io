import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { ExportFields } from './ExportFields';
import { expectFormatPicker, expectRatioLock } from './export-fields-fixture';
import { initialExportValues } from './export-values';

const noop = () => {};

describe('Paint export fields for PNG with a locked ratio', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    const values = { ...initialExportValues, mime: 'image/png', lock: true };
    html = renderToStaticMarkup(<ExportFields values={values} change={noop} scale={noop} />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('selects PNG in the native shared format picker', () => {
    expectFormatPicker(html, 'image/png');
  });
  it('checks the aspect-ratio lock', () => {
    expectRatioLock(html, true);
  });
  it('shows only the controls that apply to PNG', () => {
    expect(html).toContain('class="wbs-checkbox"');
    expect(html).toMatch(/<input[^>]*id="exportTransparent"[^>]*checked=""/);
    expect(html).not.toContain('id="exportQuality"');
    expect(html).not.toContain('id="exportBackground"');
    expect(html).not.toContain('data-scale=');
    expect(html).toContain('Original');
  });
});

describe('Paint export fields for JPEG with a free ratio', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    const values = { ...initialExportValues, mime: 'image/jpeg', lock: false };
    html = renderToStaticMarkup(<ExportFields values={values} change={noop} scale={noop} />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('selects JPEG in the native shared format picker', () => {
    expectFormatPicker(html, 'image/jpeg');
  });
  it('clears the aspect-ratio lock', () => {
    expectRatioLock(html, false);
  });
  it('shows quality and background, and blocks transparency', () => {
    expect(html).toMatch(/<input[^>]*id="exportTransparent"[^>]*disabled=""/);
    expect(html).toContain('id="exportQuality"');
    expect(html).toContain('id="exportBackground"');
    expect(html).not.toContain('id="exportQualityOption"');
    expect(html).not.toContain('id="exportBackgroundOption"');
  });
});

describe('Paint export fields for WebP', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    const values = { ...initialExportValues, mime: 'image/webp' };
    html = renderToStaticMarkup(<ExportFields values={values} change={noop} scale={noop} />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('selects WebP in the native shared format picker', () => {
    expectFormatPicker(html, 'image/webp');
  });
});
