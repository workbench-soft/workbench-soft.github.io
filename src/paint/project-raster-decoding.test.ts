import { afterEach, describe, expect, it, vi } from 'vitest';
import { decodeProject } from './engine/project-decode';
import { projectRasterFixture } from './project-raster-decoding-fixture';

afterEach(() => vi.restoreAllMocks());

describe.each([false, true])('Project PNG preflight (recovery=%s)', (recovery) => {
  it('rejects mismatched encoded dimensions before allocating any layer', async () => {
    const { project, layer, options, newLayer } = projectRasterFixture(recovery);
    const createURL = vi.spyOn(URL, 'createObjectURL');
    project.width = 2;
    project.layers.push({ ...layer, name: 'Second' });
    await expect(decodeProject(project, options)).rejects.toThrow(/PNG.*dimensions/);
    expect(newLayer).not.toHaveBeenCalled();
    expect(createURL).not.toHaveBeenCalled();
  });

  it('validates retained originals before allocating their visible layer', async () => {
    const { project, layer, options, newLayer } = projectRasterFixture(recovery);
    const createURL = vi.spyOn(URL, 'createObjectURL');
    const originalRaster = {
      png: layer.png,
      width: 2,
      height: 1,
      bounds: { x: 0, y: 0, w: 2, h: 1 },
      matrix: [0.5, 0, 0, 1, 0, 0],
    };
    const candidate = { ...project, layers: [layer, { ...layer, originalRaster }] };
    await expect(decodeProject(candidate, options)).rejects.toThrow(/PNG.*dimensions/);
    expect(newLayer).not.toHaveBeenCalled();
    expect(createURL).not.toHaveBeenCalled();
    expect(options.cache.restore).not.toHaveBeenCalled();
  });

  it('does not skip validation of a corrupt image when its pixel ID is cached', async () => {
    const { project, layer, options, newLayer } = projectRasterFixture(recovery);
    const png = recovery ? new Blob(['corrupt'], { type: 'image/png' }) : 'data:image/png;base64,Y29ycnVwdA==';
    const candidate = { ...project, layers: [layer, { ...layer, pixelId: 7, png }] };
    const pixels = new Map([[7, { width: 1, height: 1 } as HTMLCanvasElement]]);
    await expect(decodeProject(candidate, { ...options, pixels })).rejects.toThrow(/PNG/);
    expect(newLayer).not.toHaveBeenCalled();
  });
});
