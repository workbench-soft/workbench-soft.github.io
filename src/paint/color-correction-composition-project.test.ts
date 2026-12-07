import { describe, expect, it } from 'vitest';
import { encodeCompositionProject, prepareCompositionProject } from './engine/color-correction-composition-project';
import { prepareCorrectionProject } from './engine/color-correction-project';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import { validateProject } from './engine/project-validation';
import type { CorrectionStack } from './engine/color-correction-stack';

function recipe(exposure: number) {
  const settings = defaultAdvancedCorrection();
  settings.values.exposure = exposure;
  return settings;
}

function stack(): CorrectionStack {
  return {
    version: 3,
    records: [
      { id: '1'.repeat(32), enabled: true, recipe: recipe(1) },
      { id: '2'.repeat(32), enabled: false, recipe: recipe(-1) },
    ],
  };
}

function base() {
  return { format: 'workbench-paint', version: 1, width: 2, height: 2, active: 0, layers: [{ png: 'data:image/png;base64,AAAA' }] };
}

describe('P25 composition project metadata contract', () => {
  it('preserves legacy project identity and layer-only decoding', () => {
    const project = base();
    expect(encodeCompositionProject(project)).toBe(project);
    const layerOnly = { ...project, version: 2, layers: [{ ...project.layers[0], colorCorrection: stack() }] };
    expect(encodeCompositionProject(layerOnly)).toBe(layerOnly);
    for (const legacy of [project, layerOnly])
      expect(prepareCompositionProject(legacy)).toEqual({
        ...prepareCorrectionProject(legacy),
        compositionCorrection: undefined,
      });
  });

  it('round-trips ordered editable records without altering source rasters or earlier snapshots', () => {
    const project = base();
    const correction = stack();
    const encoded = encodeCompositionProject(project, correction);
    expect(encoded.version).toBe(3);
    expect(encoded.layers).toBe(project.layers);
    expect(project.version).toBe(1);
    correction.records[0].recipe.values.exposure = 2;
    const decoded = prepareCompositionProject(JSON.parse(JSON.stringify(encoded)));
    expect(decoded.project).toEqual(project);
    expect(decoded.compositionCorrection).toEqual(stack());
    expect(decoded.compositionCorrection).not.toBe(correction);
    expect(prepareCompositionProject(encodeCompositionProject(project, correction)).compositionCorrection).toEqual(correction);
  });

  it('retains recovery metadata and independent layer corrections across structured clone', () => {
    const layer = { version: 2, enabled: true, recipe: recipe(0.5), mask: {
      format: 'alpha8', x: 0, y: 0, width: 1, height: 1, data: 'gA==',
    } };
    const project = { ...base(), version: 2, resized: true, layers: [
      { png: new Blob(['png'], { type: 'image/png' }), pixelId: 3, colorCorrection: layer },
    ] };
    const encoded = encodeCompositionProject(project, stack());
    expect(encoded.layers).toBe(project.layers);
    const decoded = prepareCompositionProject(structuredClone(encoded));
    expect(decoded.project).toEqual({ ...project, version: 1 });
    expect(decoded.corrections).toEqual([layer]);
    expect(decoded.compositionCorrection).toEqual(stack());
  });

  it('rejects unsupported versions, unsafe dimensions, sparse records and invalid adjustments', () => {
    const project = base();
    const encoded = encodeCompositionProject(project, stack());
    const invalid = [
      { ...encoded, version: 1 }, { ...encoded, version: 2 }, { ...encoded, version: 4 },
      { ...project, version: 3 }, { ...encoded, compositionCorrection: undefined },
      { ...encoded, width: NaN }, { ...encoded, width: 8193 }, { ...encoded, width: 8192, height: 8192 },
      { ...encoded, layers: [] }, { ...encoded, layers: Array(33).fill({}) },
      { ...encoded, compositionCorrection: { version: 3, records: [] } },
      { ...encoded, compositionCorrection: { version: 3, records: Array(1) } },
      { ...encoded, compositionCorrection: { version: 3, records: [stack().records[0], stack().records[0]] } },
      { ...encoded, compositionCorrection: { version: 3, records: [{ ...stack().records[0], mask: undefined }] } },
    ];
    for (const candidate of invalid) expect(() => prepareCompositionProject(candidate)).toThrow();
    const correction = stack();
    correction.records[0].recipe.values.exposure = NaN;
    expect(() => encodeCompositionProject(project, correction)).toThrow();
  });

  it('keeps the current raster-only reader closed to composition projects until integration', () => {
    const encoded = encodeCompositionProject(base(), stack());
    expect(() => validateProject(encoded, { maxPixels: 8_000_000, maxLayers: 32, maxLayerPixels: 64_000_000 })).toThrow();
    expect(() => encodeCompositionProject(encoded)).toThrow();
  });
});
