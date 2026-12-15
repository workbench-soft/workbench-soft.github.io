import ts from 'typescript';
import { fileURLToPath } from 'node:url';
import {
  globalBrowserProperty,
  globalThisAliases,
  globalThisDestructuredProperties,
  isLocal,
} from './module-ambient-browser-ast';

// Canonical engine modules must not depend on ambient browser globals.
// Browser adapters must pass their owning document and window explicitly.
const legacy: Readonly<Record<string, number>> = {};

export const ambientCompilerOptions = {
  noLib: true,
  noResolve: true,
  types: [],
  target: ts.ScriptTarget.ESNext,
};

export function countAmbientBrowserAccesses(file: ts.SourceFile, checker: ts.TypeChecker) {
  const aliases = globalThisAliases(file, checker);
  let count = 0;
  const visit = (node: ts.Node) => {
    if (ts.isIdentifier(node)) {
      const local = isLocal(node, file, checker);
      const symbol = checker.getSymbolAtLocation(node);
      const alias = !!symbol && aliases.has(symbol);
      if (!local || alias) {
        const direct =
          !local &&
          ['document', 'window'].includes(node.text) &&
          !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) &&
          !(ts.isBindingElement(node.parent) && node.parent.propertyName === node);
        const property = !local && node.text === 'globalThis' ? globalBrowserProperty(node) : null;
        const throughGlobal = property !== null && ['document', 'window'].includes(property);
        const throughAlias =
          alias && ['document', 'window'].includes(globalBrowserProperty(node) || '');
        if (direct || throughGlobal || throughAlias) count++;
        count += globalThisDestructuredProperties(node, aliases, file, checker);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return count;
}

export function ambientBrowserViolations(root: URL, paths: string[]) {
  const prefix = 'src/paint/engine/';
  const engine = paths.filter((path) => !/\.(?:test|spec)\.ts$/.test(path));
  const names = engine.map((path) => fileURLToPath(new URL(path, root)));
  const program = ts.createProgram(names, ambientCompilerOptions);
  const checker = program.getTypeChecker();
  const violations = engine.flatMap((path, index) => {
    const count = countAmbientBrowserAccesses(program.getSourceFile(names[index])!, checker);
    const limit = legacy[path.slice(prefix.length)] ?? 0;
    return count === limit ? [] : [path + ': ' + count + ' direct accesses; baseline ' + limit];
  });
  for (const name of Object.keys(legacy)) {
    if (!engine.includes(prefix + name)) {
      violations.push('Remove obsolete ambient access baseline: ' + name);
    }
  }
  return violations;
}
