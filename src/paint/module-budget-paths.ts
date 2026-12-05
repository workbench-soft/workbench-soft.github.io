import { readdirSync, readFileSync } from 'node:fs';
import { budgetGroups, budgetTrees } from './module-budget-scopes';

const repository = new URL('../../', import.meta.url);
const code = /\.(?:[cm]?js|jsx|tsx?|css)$/;

export function paintBudgetPaths() {
  const paths = new Set<string>();
  function collect(directory: string, recursive: boolean, include: (name: string) => boolean) {
    for (const entry of readdirSync(new URL(directory + '/', repository), { withFileTypes: true })) {
      const path = directory + '/' + entry.name;
      if (recursive && entry.isDirectory()) collect(path, true, include);
      else if (entry.isFile() && code.test(entry.name) && include(entry.name)) paths.add(path);
    }
  }
  for (const directory of budgetTrees) collect(directory, true, () => true);
  for (const [directory, prefixes] of budgetGroups) {
    collect(directory, false, (name) => prefixes.some((prefix) => name.startsWith(prefix)));
  }
  return [...paths].sort();
}

export function physicalLines(source: string) {
  return source.length ? source.split('\n').length - Number(source.endsWith('\n')) : 0;
}

export function paintBudgetOverages() {
  return paintBudgetPaths().flatMap((path) => {
    const lines = physicalLines(readFileSync(new URL(path, repository), 'utf8'));
    return lines > 100 ? [`${path}: ${lines} lines`] : [];
  });
}
