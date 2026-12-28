import { expect, it, vi } from 'vitest';
import { transformKeyboardCommand } from './engine/transform-keyboard-command';
import { transformCommandFixture } from './transform-command-fixture';

it.each([
  ['ArrowRight', 29, 20, 20],
  ['ArrowLeft', 28, 0, 20],
  ['ArrowUp', 30, 10, 10],
  ['ArrowDown', 31, 10, 30],
] as const)('moves the layer with Shift and %s in Safari', (code, value, x, y) => {
  const { state, sources } = transformCommandFixture();
  const ports = { consume: vi.fn(), run: vi.fn() };
  const event = { code, key: String.fromCharCode(value), shiftKey: true, metaKey: false, ctrlKey: false };
  expect(transformKeyboardCommand(event, state, sources, ports)).toBe(true);
  expect(ports.consume).toHaveBeenCalledOnce();
  expect(ports.run).toHaveBeenCalledWith(expect.objectContaining({ handle: -1 }), { x, y });
});
