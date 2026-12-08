import { readFileSync } from 'node:fs';
import { format } from 'oxfmt';
import ts from 'typescript';
import { expect, it } from 'vitest';

const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
// The generator formats emitted JavaScript; compare both sides with its formatter.
async function compile(name: string, input: string) {
  const output = ts.transpileModule(input, { compilerOptions }).outputText;
  const result = await format(name + '.js', output, { singleQuote: true, printWidth: 120 });
  expect(result.errors).toEqual([]);
  return result.code;
}
const modules = [
  'paint-port-registry',
  'editor-status',
  'editor-forms',
  'recovery-view',
  'recovery-store',
  'tool-presentation',
  'modifier-hints',
  'property-presentation',
  'tool-settings',
  'tool-settings-port',
  'recent-rows-port',
  'native-recent-panel',
  'native-recent-rows',
  'recent-dialog-position',
  'recent-dialog',
  'recent-list',
  'recent-panel',
  'upscale-feedback',
  'inpaint-form-state',
  'upscale-settings',
  'upscale-model-view',
  'upscale-result-view',
  'inpaint-dialog-port',
  'inpaint-popover',
  'upscale-dialog-port',
  'upscale-actions',
  'file-command-port',
  'file-commands',
  'layer-command-port',
  'layer-commands',
  'layer-list',
  'layer-operations',
  'layer-rename',
  'layer-controls-port',
  'viewport-command-port',
  'tool-palette-port',
  'advanced-field-schema',
  'advanced-settings-port',
  'property-button-schema',
  'property-actions-port',
  'native-property-presentation',
  'export-controller',
  'export-fields',
  'native-export-view',
  'raster-commit-port',
  'raster-projection-surface',
];

it.each(modules)('ships the canonical %s port at its standalone path', async (name) => {
  const source = readFileSync(new URL('../engine/' + name + '.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
  expect(await compile(name, runtime)).toBe(await compile(name, source));
});
