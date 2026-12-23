import { describe, expect, it } from 'vitest';
import {
  portableProject,
  projectHeader,
  layerMetadata,
  validateLayer,
  validateProject,
} from '../../public/paint/modules/project-format.js';
import { trimHistory } from '../../public/paint/modules/history-budget.js';
import { createProjectEncoder } from '../../public/paint/modules/project-encoding.js';
import { stubFileReader } from '../paint/portable-project-fixture';
import { createRecoveryEncoder } from '../../public/paint/modules/recovery-encoder.js';

const limits = { maxPixels: 1000, maxLayers: 4, maxLayerPixels: 4000 };
const png = 'data:image/png;base64,AA==';
const metadata = { name: 'Object', visible: true, locked: false, opacity: 1, blend: 'source-over' };
const portableCanvas = {
  width: 10,
  height: 10,
  toBlob: (done: BlobCallback) => done(new Blob([Uint8Array.of(0)], { type: 'image/png' })),
} as HTMLCanvasElement;
const encodeProject = async <L extends { id: number; canvas: HTMLCanvasElement }>(layers: readonly L[]) =>
  portableProject(await createProjectEncoder(new WeakSet())({ width: 10, height: 10, layers, activeId: 3 }, new Map()));

stubFileReader();

describe('Paint project format', () => {
  it('keeps the existing version and active layer index', async () => {
    const layers = [{ ...metadata, id: 3, canvas: portableCanvas }];
    const project = await encodeProject(layers);
    expect(project).toEqual({ ...projectHeader(10, 10, layers, 3), layers: [{ ...metadata, png }] });
    expect(project.version).toBe(1);
    expect(project.active).toBe(0);
    expect(() => validateProject(project, limits)).not.toThrow();
    expect(() => validateLayer(project.layers[0], new Set(['source-over']), false)).not.toThrow();
  });

  it('preserves optional persistent layer keys and rejects invalid or duplicate keys', async () => {
    const layerKey = '0123456789abcdef0123456789abcdef';
    const layers = [{ ...metadata, id: 3, layerKey, canvas: portableCanvas }];
    const project = await encodeProject(layers);
    expect(project.layers[0].layerKey).toBe(layerKey);
    expect(layerMetadata(project.layers[0])).toMatchObject({ layerKey });
    expect(() => validateProject(project, limits)).not.toThrow();
    expect(() => validateProject({ ...project, layers: [...project.layers, ...project.layers] }, limits)).toThrow();
    expect(() =>
      validateProject({ ...project, layers: [{ ...project.layers[0], layerKey: 'invalid' }] }, limits),
    ).toThrow();
    expect(layerMetadata({ ...metadata, png })).not.toHaveProperty('layerKey');
  });

  it('rejects malformed project dimensions, null layers and nonfinite opacity', () => {
    const project = { format: 'workbench-paint', version: 1, width: 10, height: 10, layers: [{}] };
    expect(() => validateProject({ ...project, width: 10000 }, limits)).toThrow();
    expect(() => validateProject({ ...project, layers: [] }, limits)).toThrow();
    expect(() => validateLayer(null, new Set(), false)).toThrow();
    expect(() => validateLayer({ ...metadata, png, opacity: NaN }, new Set(['source-over']), false)).toThrow();
  });
});

describe('Paint history budget', () => {
  const canvas = () => ({ width: 10, height: 10 });
  const state = (...canvases: ReturnType<typeof canvas>[]) => ({ layers: canvases.map((canvas) => ({ canvas })) });

  it('counts shared canvases once and does not count current layers', () => {
    const shared = canvas();
    const current = canvas();
    const history = [state(shared, current), state(shared), state(shared, current)];
    trimHistory(history, [{ canvas: current }], 25, 400);
    expect(history).toHaveLength(3);
  });

  it('removes oldest snapshots until the unique byte budget is met', () => {
    const a = canvas();
    const b = canvas();
    const c = canvas();
    const history = [state(a, b), state(b), state(c)];
    trimHistory(history, [], 25, 400);
    expect(history).toEqual([state(c)]);
  });

  it('keeps at least the last undo snapshot even when large', () => {
    const history = [state(canvas()), state(canvas())];
    trimHistory(history, [], 25, 1);
    expect(history).toHaveLength(1);
  });
});

describe('Recovery encoding', () => {
  it('shares one PNG between unchanged snapshots and retains metadata', async () => {
    let encodes = 0;
    const blob = new Blob(['png'], { type: 'image/png' });
    const canvas = {
      toBlob: (callback: (value: Blob) => void) => {
        encodes++;
        callback(blob);
      },
    };
    const encode = createRecoveryEncoder();
    const layerKey = '0123456789abcdef0123456789abcdef';
    const first = await encode({ ...metadata, canvas, id: 1, layerKey });
    const second = await encode({ ...metadata, canvas, id: 2, layerKey, opacity: 0.5 });
    expect(encodes).toBe(1);
    expect(first.png).toBe(blob);
    expect(first).toMatchObject({ layerKey });
    expect(second).toEqual({ ...metadata, layerKey, opacity: 0.5, png: blob });
  });
});
