import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { createDocumentRevisions, createLayerFactory, hasLayerRoom, countRetainedLayerPixels } from './engine/document-model';

describe('Paint document model', () => {
  it('advances revisions without changing project generation', () => {
    const document = createDocumentRevisions();
    const revision = document.revision;
    const generation = document.generation;
    document.advance();
    expect(document.revision).not.toBe(revision);
    expect(document.generation).toBe(generation);
    document.restore(revision);
    expect(document.revision).toBe(revision);
    expect(document.generation).toBe(generation);
  });

  it('invalidates pending operations when resetting the document', () => {
    const document = createDocumentRevisions();
    const revision = document.revision;
    const generation = document.generation;
    document.reset();
    expect(document.revision).not.toBe(revision);
    expect(document.generation).not.toBe(generation);
  });

  it('captures an independent layer list with shared immutable raster references', () => {
    const document = createDocumentRevisions();
    const layer = { id: 1, canvas: {} };
    const layers = [layer];
    const snapshot = document.capture(layers, 1, 32, 64);
    expect(snapshot).toEqual({ layers, activeId: 1, width: 32, height: 64, revision: document.revision });
    expect(snapshot.layers).not.toBe(layers);
    expect(snapshot.layers[0]).toBe(layer);
    layers.push({ id: 2, canvas: {} });
    document.advance();
    expect(snapshot.layers).toHaveLength(1);
    expect(snapshot.revision).not.toBe(document.revision);
  });

  it('creates sized canvases and assigns unique identities across layers and copies', () => {
    const factory = createLayerFactory(() => ({ width: 0, height: 0 }));
    expect(factory.nextName).toBe('Layer 1');
    const original = factory.create(factory.nextName, 10, 20);
    expect(original).toEqual({
      id: 1,
      layerKey: expect.stringMatching(/^[a-f0-9]{32}$/),
      name: 'Layer 1',
      canvas: { width: 10, height: 20 },
      visible: true,
      locked: false,
      opacity: 1,
      blend: 'source-over',
    });
    const source = { ...original, locked: true, objectSourceKey: 'source', text: 'editable' };
    const copy = factory.duplicate(source);
    expect(copy).toMatchObject({ id: 2, name: 'Layer 1 copy', locked: false, text: 'editable' });
    expect(copy).not.toHaveProperty('objectSourceKey');
    expect(copy.layerKey).toMatch(/^[a-f0-9]{32}$/);
    expect(copy.layerKey).not.toBe(original.layerKey);
    expect(copy.canvas).toBe(original.canvas);
    expect(source).toMatchObject({ locked: true, objectSourceKey: 'source' });
    expect(factory.nextName).toBe('Layer 3');
    expect(factory.create('Other', 5, 5).id).toBe(3);
  });

  it('counts shared layer canvases and retained originals once by identity', () => {
    const shared = { width: 10, height: 20 };
    const transformed = { width: 10, height: 20 };
    const original = { width: 30, height: 40 };
    const layers = [{ canvas: shared }, { canvas: shared }, { canvas: transformed }];
    expect(
      countRetainedLayerPixels(layers, (canvas) => (canvas === transformed ? original : shared)),
    ).toBe(1600);
    expect(countRetainedLayerPixels([{ canvas: original }, ...layers], () => original)).toBe(1600);
    expect(countRetainedLayerPixels([], () => undefined)).toBe(0);
    expect(countRetainedLayerPixels(layers, () => undefined)).toBe(400);
  });

  it('enforces both layer count and aggregate pixel budget', () => {
    expect(hasLayerRoom(31, 1000, 1000, 32, 32000000)).toBe(true);
    expect(hasLayerRoom(32, 1, 1, 32, 32000000)).toBe(false);
    expect(hasLayerRoom(3, 4000, 2000, 32, 32000000)).toBe(true);
    expect(hasLayerRoom(4, 4000, 2000, 32, 32000000)).toBe(false);
  });
});

it('keeps the standalone document model synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/document-model.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/document-model.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
