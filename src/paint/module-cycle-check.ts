import { posix } from 'node:path';

export function localModule(path: string, dependency: string, modules: ReadonlySet<string>) {
  if (!dependency.startsWith('.')) return null;
  const target = posix.normalize(posix.join(posix.dirname(path), dependency));
  const candidates = [target, target.replace(/\.js$/, '.ts'), target + '.ts', target + '/index.ts'];
  return candidates.find((candidate) => modules.has(candidate)) ?? null;
}

export function firstModuleCycle(graph: ReadonlyMap<string, readonly string[]>) {
  const visited = new Set<string>();
  const active = new Set<string>();
  const path: string[] = [];
  function visit(node: string): string[] | null {
    if (active.has(node)) return [...path.slice(path.indexOf(node)), node];
    if (visited.has(node)) return null;
    active.add(node);
    path.push(node);
    for (const edge of graph.get(node) ?? []) {
      const cycle = visit(edge);
      if (cycle) return cycle;
    }
    path.pop();
    active.delete(node);
    visited.add(node);
    return null;
  }
  for (const node of graph.keys()) {
    const cycle = visit(node);
    if (cycle) return cycle;
  }
  return null;
}
