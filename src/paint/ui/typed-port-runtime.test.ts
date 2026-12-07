import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
const modules = [
  'paint-port-registry',
  'editor-status',
  'editor-forms',
  'recovery-view',
  'tool-presentation',
  'modifier-hints',
  'property-presentation',
  'tool-settings',
  'tool-settings-port',
  'recent-rows-port',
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
  'layer-controls-port',
  'viewport-command-port',
  'tool-palette-port',
  'advanced-field-schema',
  'advanced-settings-port',
  'property-button-schema',
  'property-actions-port',
  'native-property-presentation',
];

it.each(modules)('ships the canonical %s port at its standalone path', (name) => {
  const source = readFileSync(new URL('../engine/' + name + '.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
  expect(compile(runtime)).toBe(compile(source));
});
