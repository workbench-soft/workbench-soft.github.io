import { describe, expect, it } from 'vitest';
import { encodeCompositionProject, prepareCompositionProject } from './engine/color-correction-composition-project';
import { validateProject } from './engine/project-validation';
import { base, stack } from './color-correction-composition-project-fixture';

describe('P25 composition project admission', () => {
  it('rejects unsupported versions, unsafe dimensions, sparse records and invalid adjustments', () => {
    const project = base();
    const encoded = encodeCompositionProject(project, stack());
    const duplicate = stack().records[0];
    const invalid = [
      { ...encoded, version: 1 },
      { ...encoded, version: 2 },
      { ...encoded, version: 4 },
      { ...project, version: 3 },
      { ...encoded, compositionCorrection: undefined },
      { ...encoded, width: Number.NaN },
      { ...encoded, width: 8193 },
      { ...encoded, width: 8192, height: 8192 },
      { ...encoded, layers: [] },
      { ...encoded, layers: Array.from({ length: 33 }, () => ({})) },
      { ...encoded, compositionCorrection: { version: 3, records: [] } },
      { ...encoded, compositionCorrection: { version: 3, records: Array(1) } },
      { ...encoded, compositionCorrection: { version: 3, records: [duplicate, duplicate] } },
      { ...encoded, compositionCorrection: { version: 3, records: [{ ...duplicate, mask: undefined }] } },
    ];
    for (const candidate of invalid) expect(() => prepareCompositionProject(candidate)).toThrow();
    const correction = stack();
    correction.records[0].recipe.values.exposure = Number.NaN;
    expect(() => encodeCompositionProject(project, correction)).toThrow();
  });

  it('keeps the current raster-only reader closed to composition projects until integration', () => {
    const encoded = encodeCompositionProject(base(), stack());
    const limits = { maxPixels: 8_000_000, maxLayers: 32, maxLayerPixels: 64_000_000 };
    expect(() => validateProject(encoded, limits)).toThrow();
    expect(() => encodeCompositionProject(encoded)).toThrow();
  });
});
