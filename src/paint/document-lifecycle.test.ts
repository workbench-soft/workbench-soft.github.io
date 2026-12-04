import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { resetDocument, resizeDocumentSurfaces, restoreDocument } from './engine/document-lifecycle';

function fixture() {
  const calls: string[] = [];
  const action = (name: string) => vi.fn(() => calls.push(name));
  const ports = {
    size: () => ({ width: 100, height: 50 }),
    resize: action('resize'),
    clearSelection: action('clearSelection'),
    clearPickedObject: action('clearPicked'),
    restoreRevision: action('revision'),
    replaceLayers: action('layers'),
    restoreTextBounds: action('text'),
    activate: action('activate'),
    resetClone: action('clone'),
    updateGuide: action('guide'),
    renderDocument: action('document'),
    renderLayers: action('renderLayers'),
    refreshTransform: action('transform'),
    renderOverlay: action('overlay'),
    fit: action('fit'),
    refreshDirtyState: action('dirty'),
    resetRecovery: action('recovery'),
    resetRevision: action('resetRevision'),
    resetOpacity: action('opacity'),
    createBackground: action('background'),
    resetHistory: action('resetHistory'),
    refreshHistory: action('history'),
    markSaved: action('saved'),
  };
  const state = {
    width: 100,
    height: 50,
    revision: Symbol(),
    layers: [
      { id: 1, text: null },
      { id: 2, text: 'text' },
    ],
    activeId: 2,
  };
  return { calls, ports, state };
}

describe('Paint document lifecycle', () => {
  it('restores shallow layer ownership and text metadata without resizing an unchanged document', () => {
    const { calls, ports, state } = fixture();
    restoreDocument(state, ports);
    expect(calls).toEqual([
      'clearPicked',
      'revision',
      'layers',
      'text',
      'activate',
      'clone',
      'guide',
      'document',
      'renderLayers',
      'transform',
      'overlay',
      'dirty',
    ]);
    expect(ports.replaceLayers).toHaveBeenCalledWith(state.layers);
    expect(ports.restoreTextBounds).toHaveBeenCalledWith(state.layers[1]);
    expect(ports.activate).toHaveBeenCalledWith(2);
  });

  it('clears selection and fits only when restoration changes dimensions', () => {
    const { calls, ports, state } = fixture();
    restoreDocument({ ...state, width: 200 }, ports);
    expect(calls.slice(0, 2)).toEqual(['resize', 'clearSelection']);
    expect(ports.resize).toHaveBeenCalledWith(200, 50);
    expect(calls.slice(-2)).toEqual(['fit', 'dirty']);
  });

  it('resets recovery, revisions and history in the original order', () => {
    const { calls, ports } = fixture();
    resetDocument(80, 90, ports);
    expect(calls).toEqual([
      'recovery',
      'resetRevision',
      'resize',
      'opacity',
      'background',
      'clearSelection',
      'clone',
      'guide',
      'resetHistory',
      'history',
      'saved',
      'document',
      'renderLayers',
      'overlay',
      'fit',
    ]);
    expect(ports.resize).toHaveBeenCalledWith(80, 90);
  });

  it('resizes every supplied canvas surface', () => {
    const surfaces = [
      { width: 1, height: 1 },
      { width: 2, height: 2 },
    ];
    resizeDocumentSurfaces(surfaces, 40, 60);
    expect(surfaces).toEqual([
      { width: 40, height: 60 },
      { width: 40, height: 60 },
    ]);
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/document-lifecycle.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/document-lifecycle.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
