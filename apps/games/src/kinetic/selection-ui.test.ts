import { describe, expect, it, vi } from 'vitest';
import { render, type ComponentProps, type VNode } from 'preact';
import { updateSelection } from './selection-ui.ts';
import { cancelPointers } from './pointer-edit.ts';
import { selectOnly, selectionIds } from './selection-state.ts';
import { SelectionPanel } from '../components/kinetic/SelectionPanel.tsx';
import { SelectionDetailsPanel } from '../components/kinetic/SelectionDetailsPanel.tsx';
import { part } from '../shared/machine-puzzle-builder.ts';
import type { EditorState } from './state.ts';

vi.mock('preact', async (original) => ({
  ...(await original<typeof import('preact')>()),
  render: vi.fn<typeof render>(),
}));
vi.mock('./dom.ts', () => ({ el: () => ({}) }));
vi.mock('./pointer-edit.ts', () => ({ cancelPointers: vi.fn<typeof cancelPointers>() }));

describe('Inspector single and group selection callbacks', () => {
  it('preserves the first connection endpoint through the single picker and clears it for a group', () => {
    const s = {
      design: { parts: [part('a', 'ball', 100, 100), part('b', 'ball', 200, 100)], links: [] },
      selected: 'a',
      selectedIds: new Set(['a']),
      firstLink: 'a',
    } as unknown as EditorState;
    const onSelect = vi.fn<(id: string) => void>((id) => selectOnly(s, id));
    const onGroupChange = vi.fn<() => void>();
    updateSelection(s, onSelect, onGroupChange);
    const trees = vi.mocked(render).mock.calls.map(([tree]) => tree as VNode);
    const props = (
      trees.findLast((tree) => tree.type === SelectionPanel) as VNode<ComponentProps<typeof SelectionPanel>>
    ).props;
    const group = (
      trees.findLast((tree) => tree.type === SelectionDetailsPanel) as VNode<
        ComponentProps<typeof SelectionDetailsPanel>
      >
    ).props;
    props.onSelect('b');
    expect(cancelPointers).toHaveBeenCalledWith(s);
    expect(s.firstLink).toBe('a');
    expect(selectionIds(s)).toEqual(['b']);
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('b');
    expect(onGroupChange).not.toHaveBeenCalled();
    group.onToggle('a');
    expect(selectionIds(s)).toEqual(['b', 'a']);
    expect(s.firstLink).toBe('');
    expect(onGroupChange).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledOnce();
  });
});
