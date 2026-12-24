import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { loadProjectHistory } from './engine/project-history-loader';

function fixture() {
  const readDraft = vi.fn(async (_id: string) => ({
    project: 'current',
    baseline: 'original',
    undo: Array.from({ length: 30 }, (_, index) => 'undo' + index),
    redo: ['redo'],
  }));
  const decode = vi.fn(async (project: string | undefined, _id: string | null, _pixels: Map<string, unknown>) => ({
    project,
  }));
  return { readDraft, decode };
}

describe('Paint project history loading', () => {
  it('loads portable files without reading drafts and shares the current baseline', async () => {
    const ports = fixture();
    const file = { size: 10, text: async () => JSON.stringify('portable') };
    const result = await loadProjectHistory(file, null, ports);
    expect(ports.readDraft).not.toHaveBeenCalled();
    expect(result.current).toEqual({ project: 'portable' });
    expect(result.baseline).toBe(result.current);
    expect(result.past).toEqual([]);
    expect(result.next).toEqual([]);
  });

  it('preserves recovery order and shares decoded rasters across the capped history', async () => {
    const ports = fixture();
    const result = await loadProjectHistory(null, 'draft', ports);
    expect(ports.readDraft).toHaveBeenCalledWith('draft');
    expect(result.current).toEqual({ project: 'current' });
    expect(result.baseline).toEqual({ project: 'original' });
    expect(result.past).toHaveLength(25);
    expect(result.past[0]).toEqual({ project: 'undo5' });
    expect(result.next).toEqual([{ project: 'redo' }]);
    const pixels = ports.decode.mock.calls[0][2];
    expect(ports.decode.mock.calls.every((call) => call[2] === pixels)).toBe(true);
  });

  it('rejects oversized project files before parsing or decoding', async () => {
    const ports = fixture();
    const file = { size: 201 * 1024 * 1024, text: vi.fn() };
    await expect(loadProjectHistory(file, null, ports)).rejects.toThrow('Project is too large.');
    expect(file.text).not.toHaveBeenCalled();
    expect(ports.decode).not.toHaveBeenCalled();
  });

  it('propagates decoding failure without returning a partially loaded document', async () => {
    const ports = fixture();
    ports.decode.mockRejectedValueOnce(new Error('Invalid project'));
    await expect(loadProjectHistory(null, 'draft', ports)).rejects.toThrow('Invalid project');
  });

  it.each([
    ['original', { past: 25, next: 1, baseline: 'current' }],
    ['undo29', { past: 24, next: 1, baseline: 'original' }],
    ['redo', { past: 25, next: 0, baseline: 'original' }],
  ])('opens intact artwork when %s is unreadable', async (broken, expected) => {
    const ports = fixture();
    ports.decode.mockImplementation(async (project) => {
      if (project === broken) throw new Error('Invalid PNG');
      return { project };
    });
    const result = await loadProjectHistory(null, 'draft', ports);
    expect(result.damaged).toBe(true);
    expect(result.current).toEqual({ project: 'current' });
    expect(result.baseline).toEqual({ project: expected.baseline });
    expect([result.past.length, result.next.length]).toEqual([expected.past, expected.next]);
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/project-history-loader.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(
      new URL('../../public/paint/modules/project-history-loader.js', import.meta.url),
      'utf8',
    );
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
