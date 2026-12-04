import { describe, expect, it, vi } from 'vitest';
import { createLayerList } from '../../public/paint/modules/layer-list.js';

describe('Paint layer panel', () => {
  it('keeps row identity, avoids repeated thumbnail draws, and restores focus after removal', () => {
    const focusState: { current: ElementMock | null } = { current: null };
    let draws = 0;
    class ElementMock {
      children: ElementMock[] = [];
      parent: ElementMock | null = null;
      dataset: Record<string, string> = {};
      textContent = '';
      get firstChild(): ElementMock | null {
        return this.children[0] ?? null;
      }
      get nextSibling(): ElementMock | null {
        return this.parent?.children[this.parent.children.indexOf(this) + 1] ?? null;
      }
      contains(node: ElementMock | null): boolean {
        return node === this || this.children.some((child) => child.contains(node));
      }
      append(...nodes: ElementMock[]) {
        for (const node of nodes) this.insertBefore(node, null);
      }
      replaceChildren(...nodes: ElementMock[]) {
        for (const node of [...this.children]) node.remove();
        this.append(...nodes);
      }
      insertBefore(node: ElementMock, before: ElementMock | null) {
        node.remove();
        this.children.splice(before ? this.children.indexOf(before) : this.children.length, 0, node);
        Object.assign(node, { parent: this });
      }
      remove() {
        if (!this.parent) return;
        this.parent.children.splice(this.parent.children.indexOf(this), 1);
        this.parent = null;
        if (this.contains(focusState.current)) focusState.current = null;
      }
      focus() {
        focusState.current = this;
      }
      setAttribute() {}
      getContext() {
        return {
          clearRect() {},
          drawImage() {
            draws++;
          },
        };
      }
    }
    vi.stubGlobal('document', {
      createElement: () => new ElementMock(),
      createElementNS: () => new ElementMock(),
      get activeElement() {
        return focusState.current;
      },
    });
    try {
      const list = new ElementMock();
      const render = createLayerList(list, {
        busy: () => false,
        toggle: vi.fn(),
        select: vi.fn(),
        rename: vi.fn(),
        move: vi.fn(),
      });
      const canvas = { width: 10, height: 10 };
      const layers = [
        { id: 1, name: 'One', visible: true, locked: false, canvas },
        { id: 2, name: 'Two', visible: true, locked: false, canvas },
      ];
      render(layers, 2);
      const top = list.children[0];
      const bottom = list.children[1];
      top.children[1].focus();
      expect(draws).toBe(2);
      render(layers, 1);
      expect(list.children[0]).toBe(top);
      expect(focusState.current).toBe(top.children[1]);
      expect(draws).toBe(2);
      render([...layers].reverse(), 1);
      expect(list.children).toEqual([bottom, top]);
      expect(focusState.current).toBe(top.children[1]);
      render([layers[0]], 1);
      expect(focusState.current).toBe(bottom.children[1]);
      render([layers[0]], 1, true);
      expect(draws).toBe(3);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
