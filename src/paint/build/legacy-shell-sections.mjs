// Transitional build-only adapter. The migrated viewport and footer are not emitted from this file.
export function legacyPaintSections(html) {
  const body = html.match(/<body>([\s\S]*?)<\/body>/)?.[1];
  if (!body) throw new Error('Paint legacy shell is missing its body.');
  const sections = body.match(
    /^\s*(<header>[\s\S]*?<\/header>)\s*<main>\s*(<nav\b[\s\S]*?<\/nav>)\s*<div class="viewport" id="viewport">[\s\S]*?(<aside\b[\s\S]*?<\/aside>)\s*<\/main>\s*<footer>[\s\S]*?<\/footer>\s*((?:<dialog\b[\s\S]*?<\/dialog>\s*)+)<script type="module" src="\.\/editor-engine\.js"><\/script>\s*$/,
  );
  if (!sections) throw new Error('Paint legacy sections do not match the transitional shell contract.');
  const [, header, tools, options, dialogs] = sections;
  return { header, tools, options, dialogs };
}
