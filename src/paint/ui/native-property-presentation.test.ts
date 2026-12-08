import { describe, expect, it } from 'vitest';
import { renderNativePropertyPresentation } from '../engine/native-property-presentation.js';
import type { PropertyPresentationState } from '../engine/property-presentation-types';

class NativeNode {
  dataset: Record<string, string> = {};
  children: (NativeNode | string)[] = [];
  hidden = false;
  textContent = '';
  replacements = 0;
  append(...nodes: (NativeNode | string)[]) {
    this.children.push(...nodes);
  }
  replaceChildren(...nodes: NativeNode[]) {
    this.children = nodes;
    this.replacements++;
  }
}

describe('Paint native property presentation', () => {
  it('updates native text, visibility and modifiers without replacing stable hints', () => {
    const nodes = new Map(
      ['toolName', 'toolGuide', 'cloneState', 'smartProgress', 'sizeOption', 'modifierHints'].map((id) => [
        id,
        new NativeNode(),
      ]),
    );
    const target = {
      getElementById: (id: string) => nodes.get(id),
      createElement: () => new NativeNode(),
      createTextNode: (text: string) => text,
    } as unknown as Document;
    const previous: PropertyPresentationState = {
      tool: 'brush',
      name: 'Brush',
      guide: 'Draw',
      hidden: { sizeOption: false },
      cloneMessage: '',
      hints: [],
      modifiers: {},
      smartProgress: '',
    };
    const next: PropertyPresentationState = {
      ...previous,
      tool: 'clone',
      name: 'Clone',
      guide: 'Sample',
      hidden: { sizeOption: true },
      cloneMessage: 'Anchor',
      hints: [['alt', 'Alt', 'Choose source']],
      modifiers: { alt: true },
      smartProgress: 'Ready',
    };
    renderNativePropertyPresentation(target, next, previous);
    expect(nodes.get('toolName')?.textContent).toBe('Clone');
    expect(nodes.get('toolGuide')?.textContent).toBe('Sample');
    expect(nodes.get('cloneState')?.hidden).toBe(false);
    expect(nodes.get('cloneState')?.textContent).toBe('Anchor');
    expect(nodes.get('sizeOption')?.hidden).toBe(true);
    expect(nodes.get('smartProgress')?.textContent).toBe('Ready');
    const container = nodes.get('modifierHints')!;
    const hint = container.children[0] as NativeNode;
    expect(hint.dataset).toEqual({ modifier: 'alt', active: 'true' });
    expect(container.replacements).toBe(1);
    renderNativePropertyPresentation(target, { ...next, modifiers: { alt: false } }, next);
    expect(hint.dataset.active).toBe('false');
    expect(container.children[0]).toBe(hint);
    expect(container.replacements).toBe(1);
  });
});
