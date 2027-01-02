import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const root = new URL('../', import.meta.url);

function dependencies(code: string) {
  // Type-only declarations are erased. Visit both static imports/re-exports
  // and literal lazy imports, so moving a recipe behind import() cannot leak it.
  const values = code.replace(/(?:import|export)\s+type\b[^;]*;/g, '');
  const paths = [...values.matchAll(/(?:import|export)\s+([^;]*?)\sfrom\s*['"]([^'"]+)['"]/g)]
    .filter(([, clause]) => {
      const named = clause.trim().match(/^\{([\s\S]*)\}$/);
      return (
        !named ||
        !named[1]
          .split(',')
          .filter((name) => name.trim())
          .every((name) => /^\s*type\s/.test(name))
      );
    })
    .map((match) => match[2]);
  paths.push(...[...values.matchAll(/import\s*['"]([^'"]+)['"]/g)].map((match) => match[1]));
  paths.push(...[...values.matchAll(/import\s*\(\s*['"]([^'"]+)['"]\s*\)/g)].map((match) => match[1]));
  return paths.filter((path) => path.startsWith('.') && /\.(?:ts|tsx)$/.test(path));
}

function graph(entries: string[]) {
  const visited = new Set<string>();
  const pending = entries.map((path) => new URL(path, root));
  while (pending.length) {
    const path = pending.pop()!;
    if (visited.has(path.href)) continue;
    visited.add(path.href);
    pending.push(...dependencies(readFileSync(path, 'utf8')).map((next) => new URL(next, path)));
  }
  // Slice the URL, not a file path, so Windows backslashes cannot hide a module.
  return [...visited].map((href) => href.slice(root.href.length));
}

describe('W05 browser reference boundary', () => {
  it('keeps authoring and reference corpora unreachable from browser entry points', () => {
    const modules = graph(['kinetic/editor.ts', 'kinetic/feedback-ui.ts']);
    const reachable = new Set(modules);
    const required = [
      'shared/machine-authored-public.ts',
      'shared/machine-generated-public.ts',
      'shared/machine-v2-generator.ts',
      'shared/machine-mission-validation.ts',
    ];
    expect(required.filter((path) => !reachable.has(path))).toEqual([]);
    const privateModules = modules.filter(
      (path) =>
        /machine-authored(?:\.ts|-(?!public)[^/]+\.ts)$/.test(path) ||
        /machine-curated-(?:source|legacy-|circuit-|physical-)/.test(path) ||
        /machine-(?:reference-|generated-reference|mission-contract|remix\.ts|power-remix\.ts)/.test(path),
    );
    expect(privateModules).toEqual([]);
  });

  it('recognizes lazy imports and re-exports but erases type-only edges', () => {
    expect(
      dependencies(
        [
          "import type { Recipe } from './private.ts';",
          "import { type Recipe } from './private.ts';",
          "export type { Recipe } from './private.ts';",
          "import { type Recipe, read } from './value.ts';",
          "export { read } from './barrel.ts';",
          "const lazy = () => import('./lazy.ts');",
          "import './side-effect.ts';",
        ].join('\n'),
      ),
    ).toEqual(['./value.ts', './barrel.ts', './side-effect.ts', './lazy.ts']);
  });
});
