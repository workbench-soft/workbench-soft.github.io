import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ExportFields } from './ExportFields';
import { initialExportValues } from './export-values';

const noop = () => {};

describe('React export field presentation', () => {
  it('renders the native shared format picker with all existing controlled choices', () => {
    for (const mime of ['image/png', 'image/jpeg', 'image/webp']) {
      const markup = renderToStaticMarkup(
        <ExportFields values={{ ...initialExportValues, mime }} change={noop} scale={noop} />,
      );
      expect(markup).toContain('data-variant="native-select"');
      expect(markup).toContain('<label for="exportFormat" class="wbs-field-label">Format</label>');
      const select = markup.match(/<select id="exportFormat"[^>]*>[\s\S]*?<\/select>/)?.[0];
      expect(select).toContain('class="wbs-select-input"');
      expect(select).toContain('<option value="" disabled="">Choose format</option>');
      for (const option of ['image/png', 'image/jpeg', 'image/webp']) {
        expect(select).toContain('<option value="' + option + '"' + (option === mime ? ' selected=""' : '') + '>');
      }
      expect(select).not.toContain('aria-invalid');
    }
  });

  it('renders the controlled aspect-ratio lock as a shared binary checkbox', () => {
    for (const lock of [true, false]) {
      const markup = renderToStaticMarkup(
        <ExportFields values={{ ...initialExportValues, lock }} change={noop} scale={noop} />,
      );
      const input = markup.match(
        /<label class="wbs-checkbox" data-variant="binary"><input[^>]*id="exportLock"[^>]*>/,
      )?.[0];
      expect(input).toBeDefined();
      expect(input).toContain('aria-labelledby="exportLock-label"');
      expect(input).not.toContain('disabled=');
      expect(input?.includes('checked=""')).toBe(lock);
      expect(markup).toContain('id="exportLock-label" class="wbs-checkbox-label">Preserve aspect ratio</span>');
    }
  });

  it('only renders controls that apply to the selected format', () => {
    const png = renderToStaticMarkup(<ExportFields values={initialExportValues} change={noop} scale={noop} />);
    expect(png).toContain('class="wbs-checkbox"');
    expect(png).toMatch(/<input[^>]*id="exportTransparent"[^>]*checked=""/);
    expect(png).not.toContain('id="exportQuality"');
    expect(png).not.toContain('id="exportBackground"');
    expect(png).not.toContain('data-scale=');
    expect(png).toContain('Original');
    const jpeg = renderToStaticMarkup(
      <ExportFields values={{ ...initialExportValues, mime: 'image/jpeg' }} change={noop} scale={noop} />,
    );
    expect(jpeg).toMatch(/<input[^>]*id="exportTransparent"[^>]*disabled=""/);
    expect(jpeg).toContain('id="exportQuality"');
    expect(jpeg).toContain('id="exportBackground"');
    expect(jpeg).not.toContain('id="exportQualityOption"');
    expect(jpeg).not.toContain('id="exportBackgroundOption"');
  });
});
