// @vitest-environment jsdom
import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { PartTile } from '../components/kinetic/PartTile.tsx';
import { AboutWindow } from '../components/kinetic/part-about-lazy.ts';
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

  it('describes the real default size and purpose, with a keyboard-accessible About disclosure and favorite', async () => {
    const onFavorite = vi.fn<(kind: Kind) => void>();
    const root = document.createElement('div');
    document.body.append(root);
    try {
      act(() => {
        render(
          h(PartTile, {
            row,
            canEdit: true,
            visible: true,
            selected: true,
            favorite: true,
            onSelect: () => {},
            onFavorite,
          }),
          root,
        );
      });
      const button = root.querySelector<HTMLButtonElement>('button.part')!;
      expect(button.getAttribute('aria-pressed')).toBe('true');
      expect(button.getAttribute('aria-describedby')).toBe('part-purpose-ball part-material-ball');
      expect(button.disabled).toBe(false);
      expect(button.getAttribute('aria-label')).toBeNull();
      expect(button.querySelector('span')?.textContent).toBe('Brass ball');
      expect(button.querySelector('[data-stock]')?.textContent).toBe('Payload');
      expect(root.querySelector('#part-size-ball')?.textContent).toBe('44 × 44 px');
      expect(root.querySelector('#part-purpose-ball')?.textContent).toContain('rolls');
      const about = root.querySelector<HTMLButtonElement>('.part-about-trigger')!;
      expect(about.getAttribute('aria-label')).toBe('About Brass ball');
      expect(about.getAttribute('aria-expanded')).toBe('false');
      about.focus();
      await act(async () => {
        about.click();
        await AboutWindow.load();
      });
      expect(about.getAttribute('aria-expanded')).toBe('true');
      const panel = root.querySelector('#part-about-ball')!;
      expect(panel.querySelector('#part-size-ball')?.textContent).toBe('44 × 44 px');
      const favorite = panel.querySelector<HTMLButtonElement>('.part-favorite')!;
      expect(favorite.type).toBe('button');
      expect(favorite.getAttribute('aria-label')).toBe('Favorite Brass ball');
      expect(favorite.getAttribute('aria-pressed')).toBe('true');
      act(() => favorite.click());
      expect(onFavorite).toHaveBeenCalledExactlyOnceWith('ball');
      act(() => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      });
      expect(root.querySelector('#part-about-ball')).toBeNull();
      expect(document.activeElement).toBe(about);
    } finally {
      act(() => render(null, root));
      root.remove();
    }
  });
});
