import ts from 'typescript';

export function isLocal(node: ts.Identifier, file: ts.SourceFile, checker: ts.TypeChecker) {
  const declarations = checker.getSymbolAtLocation(node)?.declarations ?? [];
  return declarations.some((decl) => decl.getSourceFile() === file);
}

export function globalBrowserProperty(node: ts.Identifier) {
  const parent = node.parent;
  if (!parent) return null;
  if (ts.isPropertyAccessExpression(parent) && parent.expression === node) return parent.name.text;
  const argument =
    ts.isElementAccessExpression(parent) && parent.expression === node
      ? parent.argumentExpression
      : null;
  return argument && ts.isStringLiteral(argument) ? argument.text : null;
}

export function globalThisAliases(file: ts.SourceFile, checker: ts.TypeChecker) {
  const aliases = new Set<ts.Symbol>();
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
        if (target) aliases.add(target);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return aliases;
}

export function globalThisDestructuredProperties(
  node: ts.Identifier,
  aliases: Set<ts.Symbol>,
  file: ts.SourceFile,
  checker: ts.TypeChecker,
) {
  const declaration = node.parent;
  if (
    !declaration ||
    !ts.isVariableDeclaration(declaration) ||
    declaration.initializer !== node ||
    !ts.isObjectBindingPattern(declaration.name)
  )
    return 0;
  const symbol = checker.getSymbolAtLocation(node);
  const global = node.text === 'globalThis' && !isLocal(node, file, checker);
  if (!global && (!symbol || !aliases.has(symbol))) return 0;
  return declaration.name.elements.filter((element) => {
    const property = element.propertyName ?? element.name;
    return (
      (ts.isIdentifier(property) || ts.isStringLiteral(property)) &&
      ['document', 'window'].includes(property.text)
    );
  }).length;
}
