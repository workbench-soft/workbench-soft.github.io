import ts from 'typescript';
import { fileURLToPath } from 'node:url';

// Existing direct global accesses confirmed in main 0e3d359f. Migrated
// owner-document adapters have no allowance; every remaining count must shrink
// when its adapter is migrated. Local model parameters are not browser globals.
const legacy: Readonly<Record<string, number>> = {
  'download-blob.ts': 1,
  'file-drop-dialog.ts': 9,
  'inpaint-mask.ts': 1,
  'inpaint-preview.ts': 5,
  'layer-list.ts': 6,
  'mask-feather.ts': 3,
  'native-recent-rows.ts': 4,
  'project-icc-png.ts': 1,
  'recent-list.ts': 2,
  'shortcut-reference.ts': 5,
  'upscale-model-view.ts': 3,
};

export const ambientCompilerOptions = {
  noLib: true,
  noResolve: true,
  types: [],
  target: ts.ScriptTarget.ESNext,
};

export function countAmbientBrowserAccesses(file: ts.SourceFile, checker: ts.TypeChecker) {
  let count = 0;
  const visit = (node: ts.Node) => {
    if (
      ts.isIdentifier(node) &&
      ['document', 'window'].includes(node.text) &&
      !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) &&
      !checker.getSymbolAtLocation(node)?.declarations?.some((decl) => decl.getSourceFile() === file)
    )
      count++;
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
    if (!engine.includes(prefix + name)) violations.push('Remove obsolete ambient access baseline: ' + name);
  }
  return violations;
}
