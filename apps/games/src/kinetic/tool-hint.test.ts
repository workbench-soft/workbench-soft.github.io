import { afterEach, expect, it, vi } from 'vitest';
import { toolHint } from './tool-hint.ts';

const pointer = (coarse: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: coarse && query === '(pointer: coarse)' }));

afterEach(() => vi.unstubAllGlobals());

it('names mouse actions only where there is a mouse', () => {
  pointer(false);
  expect(toolHint(false, null, 'select')).toContain('Shift-click');
  expect(toolHint(false, null, 'pan')).toContain('Middle-drag');
  pointer(true);
  for (const tool of ['select', 'pan'] as const) {
    expect(toolHint(false, null, tool)).toContain('two fingers');
    expect(toolHint(false, null, tool)).not.toMatch(/click|Shift|Middle/);
  }
});
