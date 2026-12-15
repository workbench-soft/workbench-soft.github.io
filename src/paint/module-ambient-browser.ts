import ts from 'typescript';
import { fileURLToPath } from 'node:url';

// Canonical engine modules must not depend on ambient browser globals.
// Browser adapters must pass their owning document and window explicitly.
const legacy: Readonly<Record<string, number>> = {};

export const ambientCompilerOptions = {
  noLib: true,
  noResolve: true,
  types: [],
  target: ts.ScriptTarget.ESNext,
};

function isLocal(node: ts.Identifier, file: ts.SourceFile, checker: ts.TypeChecker) {
  const declarations = checker.getSymbolAtLocation(node)?.declarations ?? [];
  return declarations.some((decl) => decl.getSourceFile() === file);
}

function globalBrowserProperty(node: ts.Identifier) {
  const parent = node.parent;
  if (ts.isPropertyAccessExpression(parent) && parent.expression === node) return parent.name.text;
  const argument =
    ts.isElementAccessExpression(parent) && parent.expression === node
      ? parent.argumentExpression
      : null;
  return argument && ts.isStringLiteral(argument) ? argument.text : null;
}
function globalThisAliases(file: ts.SourceFile, checker: ts.TypeChecker) {
  const aliases = new Set<ts.Symbol>();
  let changed = true;
  while (changed) {
    changed = false;
    const visit = (node: ts.Node) => {
      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.initializer &&
        ts.isIdentifier(node.initializer)
      ) {
        const source = node.initializer;
        const symbol = checker.getSymbolAtLocation(source);
        const global = source.text === 'globalThis' && !isLocal(source, file, checker);
        if (global || (symbol && aliases.has(symbol))) {
          const target = checker.getSymbolAtLocation(node.name);
          if (target && !aliases.has(target)) {
            aliases.add(target);
            changed = true;
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(file);
  }
  return aliases;
}

export function countAmbientBrowserAccesses(file: ts.SourceFile, checker: ts.TypeChecker) {
  const aliases = globalThisAliases(file, checker);
  let count = 0;
  const visit = (node: ts.Node) => {
    if (ts.isIdentifier(node) && !isLocal(node, file, checker)) {
      const direct =
        ['document', 'window'].includes(node.text) &&
        !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node);
      const property = node.text === 'globalThis' ? globalBrowserProperty(node) : null;
      const symbol = checker.getSymbolAtLocation(node);
      const throughGlobal = property !== null && ['document', 'window'].includes(property);
      const throughAlias =
        !!symbol &&
        aliases.has(symbol) &&
        ['document', 'window'].includes(globalBrowserProperty(node) || '');
      if (direct || throughGlobal || throughAlias) count++;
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
