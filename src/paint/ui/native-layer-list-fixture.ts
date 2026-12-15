import { vi } from 'vitest';

export function nativeLayerFixture() {
  class Node {
    children: Node[] = [];
    parent: Node | null = null;
    dataset: Record<string, string> = {};
    attrs: Record<string, string> = {};
    get ownerDocument() {
      return document;
    }
    width = 100;
    height = 50;
    context = { drawImage: vi.fn(), clearRect: vi.fn() };
    focus = vi.fn(() => {
      document.activeElement = this;
    });

    get firstChild() {
      return this.children[0] ?? null;
    }
    get nextSibling(): Node | null {
      return this.parent?.children[this.parent.children.indexOf(this) + 1] ?? null;
    }
    setAttribute(key: string, value: string) {
      this.attrs[key] = value;
    }
    getContext() {
      return this.context;
    }
    contains(node: Node | null): boolean {
      return node === this || this.children.some((child) => child.contains(node));
    }
    remove() {
      if (!this.parent) return;
      this.parent.children.splice(this.parent.children.indexOf(this), 1);
      if (this.contains(document.activeElement)) document.activeElement = null;
      this.parent = null;
    }
    append(...nodes: Node[]) {
      for (const node of nodes) this.insertBefore(node, null);
    }
    insertBefore(node: Node, cursor: Node | null) {
      if (node === cursor) return;
      node.remove();
      this.children.splice(cursor ? this.children.indexOf(cursor) : this.children.length, 0, node);
      node.parent = this;
    }
  }
  const document = { activeElement: null as Node | null, createElement: () => new Node() };
  vi.stubGlobal('document', document);
  return { document, list: new Node(), canvas: () => new Node() };
}
