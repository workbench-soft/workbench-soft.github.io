import { afterEach, expect, it, vi } from 'vitest';
import { createAlignmentOverlay } from './engine/alignment-overlay';

function element() {
  return {
    className: '',
    hidden: false,
    style: { left: '', top: '' },
    textContent: '',
    setAttribute: vi.fn(),
    classList: { toggle: vi.fn() },
    width: 0,
    height: 0,
    getContext: () => null,
    addEventListener: vi.fn(),
  };
}

afterEach(() => vi.unstubAllGlobals());

it('preserves axis orientation, visible guides and equal-gap labels', () => {
  const canvas: ReturnType<typeof element>[] = [];
  const lines: ReturnType<typeof element>[] = [];
  vi.stubGlobal('document', { createElement: element });
  vi.stubGlobal('window', { devicePixelRatio: 2 });
  const viewport = { append: (...nodes: typeof canvas) => canvas.push(...nodes), clientWidth: 800, clientHeight: 600 };
  const stage = { append: (node: ReturnType<typeof element>) => lines.push(node) };
  const overlay = createAlignmentOverlay(viewport as unknown as HTMLElement, stage as unknown as HTMLElement);
  expect(overlay.rulerElements).toEqual({ x: canvas[1], y: canvas[0] });
  expect(lines.every((line) => line.hidden)).toBe(true);
  overlay.guides({ x: { target: 7, gap: 2.5 }, y: { target: 4 } }, 2);
  expect(lines[0].style.left).toBe('14px');
  expect(lines[0].textContent).toBe('Equal gap: 2.5 px');
  expect(lines[0].classList.toggle).toHaveBeenCalledWith('alignment-gap', true);
  expect(lines[1].style.top).toBe('8px');
  expect(lines[1].textContent).toBe('');
  overlay.guides({ x: { target: 3 } }, 1);
  expect(lines[0].textContent).toBe('');
  expect(lines[0].classList.toggle).toHaveBeenCalledWith('alignment-gap', false);
  expect(lines[1].hidden).toBe(true);
  overlay.rulers(false, 0, 0, 1, 100, 100);
  expect(canvas.every((node) => node.hidden)).toBe(true);
  overlay.rulers(true, 0, 0, 1, 100, 100);
  expect(canvas.every((node) => !node.hidden)).toBe(true);
  expect(canvas.map((node) => [node.width, node.height])).toEqual([
    [1600, 48],
    [48, 1200],
  ]);
});
