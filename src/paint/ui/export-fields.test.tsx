import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ExportFields } from './ExportFields';
import { initialExportValues } from './export-values';
import { renderDocument } from '../accessibility-fixture';

const noop = () => {};

describe('React export field presentation', () => {
  it('is accessible', async () => {
    const png = renderDocument(
      renderToStaticMarkup(<ExportFields values={initialExportValues} change={noop} scale={noop} />),
    );
    await expect(png.body).toBeAccessible();
    for (const mime of ['image/jpeg', 'image/webp']) {
      const document = renderDocument(
        renderToStaticMarkup(<ExportFields values={{ ...initialExportValues, mime }} change={noop} scale={noop} />),
      );
      await expect(document.body).toBeAccessible();
    }
  });

  it('only renders controls that apply to the selected format', () => {
    const png = renderToStaticMarkup(<ExportFields values={initialExportValues} change={noop} scale={noop} />);
    expect(png).not.toContain('id="exportQuality"');
    expect(png).not.toContain('id="exportBackground"');
    expect(png).not.toContain('data-scale=');
    expect(png).toContain('Original');
    const jpeg = renderToStaticMarkup(
      <ExportFields values={{ ...initialExportValues, mime: 'image/jpeg' }} change={noop} scale={noop} />,
    );
    expect(jpeg).toContain('id="exportQuality"');
    expect(jpeg).toContain('id="exportBackground"');
    expect(jpeg).not.toContain('id="exportQualityOption"');
    expect(jpeg).not.toContain('id="exportBackgroundOption"');
  });
});
