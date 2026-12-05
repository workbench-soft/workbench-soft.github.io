import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { modifiedKeyboardCommand, keyboardPanDelta, isGestureModifier } from './engine/keyboard-commands';
import { historyShortcut } from './engine/history-shortcut';

describe('Paint keyboard command engine', () => {
  it('maps modified viewport and selection shortcuts', () => {
    expect(['+', '=', '-', '0', '1', 'a', 'd', 'x'].map(modifiedKeyboardCommand)).toEqual([
      'zoomIn',
      'zoomIn',
      'zoomOut',
      'fit',
      'actual',
      'selectAll',
      'clearMask',
      null,
    ]);
  });

  it('preserves viewport direction and accelerated panning', () => {
    expect(keyboardPanDelta('arrowleft', false)).toEqual({ x: 40, y: 0 });
    expect(keyboardPanDelta('arrowright', true)).toEqual({ x: -120, y: 0 });
    expect(keyboardPanDelta('arrowup', true)).toEqual({ x: 0, y: 120 });
    expect(keyboardPanDelta('arrowdown', false)).toEqual({ x: 0, y: -40 });
    expect(['Shift', 'Control', 'Meta', 'Alt'].map(isGestureModifier)).toEqual([true, true, true, false]);
  });

  it('supports history shortcuts on non-Latin layouts and preserves text editing', () => {
    const event = {
      key: 'я',
      code: 'KeyZ',
      ctrlKey: true,
      metaKey: false,
      shiftKey: false,
      altKey: false,
      isComposing: false,
      defaultPrevented: false,
    };
    expect(historyShortcut(event)).toBe('undo');
    expect(historyShortcut({ ...event, shiftKey: true })).toBe('redo');
    expect(historyShortcut(event, true)).toBeNull();
    expect(historyShortcut({ ...event, isComposing: true })).toBeNull();
    expect(historyShortcut({ ...event, altKey: true })).toBeNull();
  });
});

for (const module of ['keyboard-commands', 'history-shortcut', 'keyboard-navigation', 'keyboard-routing']) {
  it(`keeps ${module} standalone runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
