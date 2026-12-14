import { readFileSync } from 'node:fs';
import { ambientBrowserViolations } from './module-ambient-browser';
import { describe, expect, it } from 'vitest';
import { paintBudgetPaths } from './module-budget-paths';
import { runtimeImports } from './module-runtime-imports';
import { firstModuleCycle, localModule } from './module-cycle-check';
import { editorSourceEvaluationTests, evaluatesEditorSource } from './module-source-evaluation';

const root = new URL('../../', import.meta.url);
const enginePaths = () =>
  new Set(paintBudgetPaths().filter((path) => path.startsWith('src/paint/engine/') && path.endsWith('.ts')));

describe('Paint engine architecture', () => {
  it('keeps eager canonical engine dependencies acyclic and outside React/editor adapters', () => {
    const paths = enginePaths();
    const graph = new Map<string, string[]>();
    const violations: string[] = [];
    for (const path of paths) {
      const imports = runtimeImports(path, readFileSync(new URL(path, root), 'utf8'));
      for (const dependency of imports) {
        if (/^(?:react(?:-dom)?(?:\/|$)|\.\.\/(?:editor|ui)\/)/.test(dependency))
          violations.push(path + ': ' + dependency);
      }
      graph.set(
        path,
        imports.flatMap((dependency) => localModule(path, dependency, paths) ?? []),
      );
    }
    expect(violations).toEqual([]);
    expect(firstModuleCycle(graph)).toBeNull();
  });

  it('prevents growth in legacy ambient browser accesses and requires a shrinking baseline', () => {
    expect(ambientBrowserViolations(root, [...enginePaths()])).toEqual([]);
  });

  it('recognizes runtime imports and excludes type-only and lazy imports', () => {
    const source = [
      "import type { State } from './state.js';",
      "import { type Point } from './point.js';",
      "import { type A, run } from './run.js';",
      "import './setup.js';",
      "export type { Options } from './options.js';",
      "export { value } from './value.js';",
      "void import('./lazy.js');",
    ].join('\n');
    expect(runtimeImports('example.ts', source)).toEqual(['./run.js', './setup.js', './value.js']);
  });

  it('reports an exact cycle without rejecting a shared leaf or type-only edge', () => {
    const graph = new Map<string, string[]>([
      ['a', ['b', 'c']],
      ['b', ['c']],
      ['c', []],
    ]);
    expect(firstModuleCycle(graph)).toBeNull();
    graph.set('c', ['a']);
    expect(firstModuleCycle(graph)).toEqual(['a', 'b', 'c', 'a']);
  });

  it('keeps editor behavior tests on direct imports instead of evaluating a sliced bundle', () => {
    expect(editorSourceEvaluationTests()).toEqual([]);
    const bundle = 'editor-' + 'engine.js';
    const execute = 'runInNew' + 'Context(code)';
    expect(evaluatesEditorSource(bundle + ' ' + execute)).toBe(true);
    expect(evaluatesEditorSource(bundle + ' readFileSync(code)')).toBe(false);
    expect(evaluatesEditorSource('worker.js ' + execute)).toBe(false);
  });
});
