import { expect, it, vi } from 'vitest';
import { renderNativeRows } from './native-recent-rows.js';

it('creates recent rows and actions in the list owner document', () => {
  const createElement = vi.fn(() => ({
    dataset: {},
    setAttribute: vi.fn(),
    append: vi.fn(),
    remove: vi.fn(),
  }));
  const ownerDocument = { createElement } as unknown as Document;
  const children: unknown[] = [];
  const list = {
    ownerDocument,
    children,
    insertBefore: vi.fn((node: unknown) => children.push(node)),
  } as unknown as HTMLElement;

  renderNativeRows(list, [{ id: 'project', name: 'Project', updated: 1 }], []);

  expect(createElement).toHaveBeenNthCalledWith(1, 'li');
  expect(createElement).toHaveBeenNthCalledWith(2, 'button');
  expect(createElement).toHaveBeenNthCalledWith(3, 'strong');
  expect(createElement).toHaveBeenNthCalledWith(4, 'small');
  expect(createElement).toHaveBeenNthCalledWith(5, 'button');
  expect(children).toHaveLength(1);
});
