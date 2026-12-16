import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ExportFields } from './ExportFields';
import { initialExportValues } from './export-values';

const noop = () => {};

describe('React export field presentation', () => {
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
