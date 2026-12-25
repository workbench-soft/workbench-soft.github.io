// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { PartTile } from '../components/kinetic/PartTile.tsx';
import { beginPartDrag } from './library-drop.ts';
import { closeCompactPanels } from './panel-ui.ts';
import { libraryElements } from './library-vnode-test-support.ts';
import { libraryRows } from './library-model.ts';
import type { Kind } from '../shared/machine.ts';

vi.mock('./library-drop.ts', () => ({ beginPartDrag: vi.fn<typeof beginPartDrag>(() => true) }));
vi.mock('./panel-ui.ts', () => ({ closeCompactPanels: vi.fn<typeof closeCompactPanels>() }));
const row = libraryRows([], -1).find((item) => item.kind === 'ball')!;

describe('Part library accessible native controls', () => {
  it('keeps disabled or hidden parts inspectable without allowing stale click or drag callbacks to place them', () => {
    const onSelect = vi.fn<(kind: Kind) => void>();
    const onFavorite = vi.fn<(kind: Kind) => void>();
    for (const blocked of [
      { row: { ...row, allowed: false, available: 1 } },
      { row: { ...row, available: 0 } },
      { canEdit: false },
      { visible: false },
    ]) {
      const node = PartTile({
        row,
        canEdit: true,
        visible: true,
        selected: true,
        favorite: false,
        onSelect,
        onFavorite,
        ...blocked,
      });
      const button = libraryElements(node).find((item) => item.type === 'button')!;
      expect(button.props.draggable).toBe(false);
      (button.props.onClick as () => void)();
      const preventDefault = vi.fn<() => void>();
      (button.props.onDragStart as (event: object) => void)({ preventDefault, dataTransfer: null });
      expect(preventDefault).toHaveBeenCalledOnce();
    }
    expect(onSelect).not.toHaveBeenCalled();
    expect(closeCompactPanels).not.toHaveBeenCalled();
    expect(beginPartDrag).not.toHaveBeenCalled();
  });
});
