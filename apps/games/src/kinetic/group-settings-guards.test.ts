import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, type ComponentProps, type VNode } from 'preact';
import { updatePartSettings } from './part-settings-ui.ts';
import type { PartSettingsPanel } from '../components/kinetic/PartSettingsPanel.tsx';
import { part } from '../shared/machine-puzzle-builder.ts';
import type { EditorState } from './state.ts';

vi.mock('preact', async (original) => ({
  ...(await original<typeof import('preact')>()),
  render: vi.fn<typeof render>(),
}));
vi.mock('./dom.ts', () => ({ el: () => ({}) }));
const state = () =>
  ({
    design: { parts: [part('a', 'manualSwitch', 100, 100), part('b', 'ball', 200, 100)], links: [] },
    selected: 'a',
    selectedIds: new Set(['a']),
    current: new Map(),
    connected: true,
    running: false,
    phase: 'edit',
    level: -1,
    send: vi.fn<EditorState['send']>(() => true),
  }) as unknown as EditorState;

function setting() {
  type Panel = VNode<ComponentProps<typeof PartSettingsPanel>>;
  const node = vi.mocked(render).mock.calls.at(-1)![0] as VNode<{ children: Panel[] }>;
  return node.props.children[0].props;
}

beforeEach(() => vi.clearAllMocks());
describe('Group instance-setting guards', () => {
  it('keeps the primary setting readable while blocking a previously enabled apply callback', () => {
    const s = state();
    updatePartSettings(s);
    const original = setting();
    expect(original).toMatchObject({ enabled: true, initial: 0 });
    s.selectedIds.add('b');
    expect(original.onApply(1)).toBe('Setting changed or editing is unavailable. Review the latest state.');
    expect(s.send).not.toHaveBeenCalled();
    updatePartSettings(s);
    expect(setting()).toMatchObject({ enabled: false, initial: 0 });
    s.selectedIds.delete('b');
    expect(original.onApply(1)).toBe('Setting change sent.');
    expect(s.send).toHaveBeenCalledExactlyOnceWith({
      t: 'edit',
      base: s.design.parts[0],
      part: { ...s.design.parts[0], switchOn: true },
    });
  });
});
