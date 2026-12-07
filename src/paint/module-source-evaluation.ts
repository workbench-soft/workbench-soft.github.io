import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const testOrFixture = /(?:\.(?:test|spec)\.|fixture[^/]*\.)[cm]?[jt]sx?$/;
const editorSource = /editor-engine\.js|paint\/index\.html/;
const executableSource =
  /\b(?:runInNewContext|runInContext|runInThisContext|eval)\s*\(|\bnew\s+(?:Function|Script)\s*\(/;

export function evaluatesEditorSource(source: string) {
  return editorSource.test(source) && executableSource.test(source);
}

export function editorSourceEvaluationTests() {
  const offenders: string[] = [];
  function visit(directory: string, paintOnly: boolean) {
    for (const entry of readdirSync(new URL(directory + '/', root), { withFileTypes: true })) {
      const path = directory + '/' + entry.name;
      if (entry.isDirectory() && !paintOnly) visit(path, false);
      else if (entry.isFile() && (!paintOnly || entry.name.startsWith('paint-')) && testOrFixture.test(entry.name)) {
        if (evaluatesEditorSource(readFileSync(new URL(path, root), 'utf8'))) offenders.push(path);
      }
    }
  }
  visit('src/paint', false);
  visit('src/lib', true);
  return offenders.sort();
}
