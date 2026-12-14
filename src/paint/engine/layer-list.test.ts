import { expect, it, vi } from 'vitest';
import { createLayerList } from './layer-list.js';
import type { LayerActions } from '../ui/layer-types.js';

it('creates layer rows, controls and thumbnails in the list owner document', () => {
  const context = { clearRect: vi.fn(), drawImage: vi.fn() } as unknown as CanvasRenderingContext2D;
  const createElement = vi.fn(() => ({
    dataset: {},
    setAttribute: vi.fn(),
    append: vi.fn(),
    remove: vi.fn(),
    focus: vi.fn(),
    getContext: vi.fn(() => context),
  }));
  const ownerDocument = { activeElement: null, createElement } as unknown as Document;
  const children: unknown[] = [];
  const list = {
    ownerDocument,
    contains: vi.fn(() => false),
    firstChild: null,
    children,
    insertBefore: vi.fn((row: unknown) => children.push(row)),
  } as unknown as HTMLElement;
  const actions = {
    busy: () => false,
    editable: () => true,
    select: vi.fn(),
    rename: vi.fn(),
    toggle: vi.fn(),
    move: vi.fn(),
  } as unknown as LayerActions;
  const render = createLayerList(list, actions);
  const canvas = { width: 36, height: 30 } as HTMLCanvasElement;

  render([{ id: 1, name: 'Background', visible: true, locked: false, canvas }], 1);

  expect(createElement).toHaveBeenNthCalledWith(1, 'div');
  expect(createElement).toHaveBeenNthCalledWith(2, 'button');
  expect(createElement).toHaveBeenNthCalledWith(3, 'button');
  expect(createElement).toHaveBeenNthCalledWith(4, 'button');
  expect(createElement).toHaveBeenNthCalledWith(5, 'canvas');
  expect(createElement).toHaveBeenNthCalledWith(6, 'span');
  expect(context.drawImage).toHaveBeenCalledWith(canvas, 0, 0, 36, 30);
  expect(children).toHaveLength(1);
});
