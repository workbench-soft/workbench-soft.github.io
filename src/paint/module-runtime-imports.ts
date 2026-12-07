import ts from 'typescript';

function runtimeImport(node: ts.ImportDeclaration) {
  const clause = node.importClause;
  if (!clause) return true;
  if (clause.isTypeOnly) return false;
  const bindings = clause.namedBindings;
  return (
    !!clause.name || !bindings || !ts.isNamedImports(bindings) || bindings.elements.some((item) => !item.isTypeOnly)
  );
}

function runtimeExport(node: ts.ExportDeclaration) {
  if (node.isTypeOnly) return false;
  const clause = node.exportClause;
  return !clause || !ts.isNamedExports(clause) || clause.elements.some((item) => !item.isTypeOnly);
}

// Type-only edges and lazy dynamic imports do not participate in eager initialization.
export function runtimeImports(path: string, source: string) {
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, false);
  return file.statements.flatMap((node) => {
    if (ts.isImportDeclaration(node) && runtimeImport(node) && ts.isStringLiteral(node.moduleSpecifier))
      return [node.moduleSpecifier.text];
    if (
      ts.isExportDeclaration(node) &&
      runtimeExport(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    )
      return [node.moduleSpecifier.text];
    return [];
  });
}
