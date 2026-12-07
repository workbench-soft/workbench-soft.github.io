import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const entry = import.meta.resolve('@workbench-soft/accessibility-checks/codemod');
const require = createRequire(entry);
const ts = require('typescript');
const base = new URL('./', entry);
const { inspectInteractions } = await import(new URL('interactions.js', base).href);
const { localModuleResolver } = await import(new URL('modules.js', base).href);
const resolveModule = localModuleResolver(process.cwd());

for (const name of process.argv.slice(2)) {
  const source = readFileSync(name, 'utf8');
  const file = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true);
  const diagnostics = inspectInteractions(ts, source, name, 'dom', resolveModule);
  console.log(name + ': ' + diagnostics.length + ' reviews');
  for (const issue of diagnostics) {
    const loc = file.getLineAndCharacterOfPosition(issue.start);
    console.log((loc.line + 1) + ':' + (loc.character + 1) + ' ' + issue.message);
  }
}
