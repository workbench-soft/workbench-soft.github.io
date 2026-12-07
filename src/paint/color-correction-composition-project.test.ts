import { describe, expect, it } from 'vitest';
import { encodeCompositionProject, prepareCompositionProject } from './engine/color-correction-composition-project';
import { prepareCorrectionProject } from './engine/color-correction-project';
import { base, recipe, stack } from './color-correction-composition-project-fixture';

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
    const later = prepareCompositionProject(encodeCompositionProject(project, correction));
    expect(later.compositionCorrection).toEqual(correction);
  });

  it('retains recovery metadata and independent layer corrections across structured clone', async () => {
    const layer = {
      version: 2,
      enabled: true,
      recipe: recipe(0.5),
      mask: { format: 'alpha8', x: 0, y: 0, width: 1, height: 1, data: 'gA==' },
    };
    const project = {
      ...base(),
      version: 2,
      resized: true,
      layers: [{ png: new Blob(['png'], { type: 'image/png' }), pixelId: 3, colorCorrection: layer }],
    };
    const encoded = encodeCompositionProject(project, stack());
    expect(encoded.layers).toBe(project.layers);
    const decoded = prepareCompositionProject(structuredClone(encoded));
    const restored = decoded.project as typeof project;
    expect(restored).toMatchObject({ ...project, version: 1 });
    expect(await restored.layers[0].png.text()).toBe('png');
    expect(decoded.corrections).toEqual([layer]);
    expect(decoded.compositionCorrection).toEqual(stack());
  });
});
