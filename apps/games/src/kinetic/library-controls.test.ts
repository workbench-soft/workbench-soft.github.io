// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { h, render } from 'preact';
import { PartTile } from '../components/kinetic/PartTile.tsx';
import { PartLibraryInfo } from '../components/kinetic/PartLibraryInfo.tsx';
import { beginPartDrag } from './library-drop.ts';
import { closeCompactPanels } from './panel-ui.ts';
import { libraryElements } from './library-vnode-test-support.ts';
import { libraryRows } from './library-model.ts';
import type { Kind } from '../shared/machine.ts';

vi.mock('./library-drop.ts', () => ({ beginPartDrag: vi.fn<typeof beginPartDrag>(() => true) }));
vi.mock('./panel-ui.ts', () => ({ closeCompactPanels: vi.fn<typeof closeCompactPanels>() }));
const row = libraryRows([], -1).find((item) => item.kind === 'ball')!;
const root = document.createElement('div');
afterEach(() => {
  render(null, root);
  root.remove();
});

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

  it('describes the real default size and purpose, with a keyboard-accessible About disclosure and favorite', () => {
    const onFavorite = vi.fn<(kind: Kind) => void>();
    const node = PartTile({
      row,
      canEdit: true,
      visible: true,
      selected: true,
      favorite: true,
      onSelect: () => {},
      onFavorite,
    });
    const button = libraryElements(node).find((item) => item.type === 'button')!;
    expect(button.props).toMatchObject({
      'aria-pressed': true,
      'aria-label': 'Brass ball, Payload',
      'aria-describedby': 'part-size-ball part-purpose-ball part-material-ball',
      disabled: false,
    });
    expect(libraryElements(node).find((item) => item.props.id === 'part-size-ball')?.props.children).toBe('44 × 44 px');
    const info = libraryElements(PartLibraryInfo({ kind: 'ball', favorite: true, onFavorite }));
    expect(info.find((item) => item.type === 'summary')?.props['aria-label']).toBe('About Brass ball');
    expect(info.find((item) => item.props.id === 'part-purpose-ball')?.props.children).toContain('rolls');
    const favorite = info.find((item) => item.type === 'button')!;
    expect(favorite.props).toMatchObject({ type: 'button', 'aria-label': 'Favorite Brass ball', 'aria-pressed': true });
    (favorite.props.onClick as () => void)();
    expect(onFavorite).toHaveBeenCalledExactlyOnceWith('ball');
  });

  it('is accessible', async () => {
    document.body.append(root);
    render(
      h(PartTile, {
        row,
        canEdit: true,
        visible: true,
        selected: false,
        favorite: false,
        onSelect: () => {},
        onFavorite: () => {},
      }),
      root,
    );
    await expect(document.body).toBeAccessible();
  });
});
