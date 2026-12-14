// @vitest-environment jsdom
import { h, render } from 'preact';
import { describe, expect, it, vi } from 'vitest';
import { PlacementPanel } from '../components/kinetic/PlacementPanel.tsx';
import { placementModel } from './placement-ui.ts';
import { placementState, setPlacementAngle } from './placement-test-support.ts';
import { libraryElements } from './library-vnode-test-support.ts';

describe('Native placement controls and error descriptions', () => {
  it('keeps a distinct connection restriction visible alongside an unfinished angle', () => {
    const s = placementState();
    s.ghost = { x: 100, y: 200 };
    s.connected = false;
    setPlacementAngle(s, '-');
    const tree = libraryElements(
      PlacementPanel({
        model: placementModel(s),
        onAngle: () => {},
        onRotate: () => {},
        onPlace: () => {},
        onCancel: () => {},
      }),
    );
    expect(tree.find((node) => node.props.id === 'placement-status')?.props.children).toContain('Reconnect');
    expect(tree.find((node) => node.props.id === 'placement-angle-error')?.props.children).toContain('decimal angle');
    expect(tree.find((node) => node.props.id === 'placement-angle')?.props['aria-describedby']).toContain(
      'placement-angle-error',
    );
  });
  it('links invalid numeric input to real labels, help and a visible error without a form-submit placement', () => {
    const s = placementState();
    s.ghost = { x: 100, y: 200 };
    setPlacementAngle(s, '-');
    const onAngle = vi.fn<(text: string) => void>();
    const tree = libraryElements(
      PlacementPanel({
        model: placementModel(s),
        onAngle,
        onRotate: () => {},
        onPlace: () => {},
        onCancel: () => {},
      }),
    );
    const input = tree.find((node) => node.props.id === 'placement-angle')!;
    expect(input.type).toBe('input');
    expect(input.props).toMatchObject({ type: 'text', inputMode: 'decimal', 'aria-invalid': true, value: '-' });
    expect(tree.find((node) => node.type === 'label')?.props.htmlFor).toBe('placement-angle');
    for (const id of (input.props['aria-describedby'] as string).split(' '))
      expect(tree.some((node) => node.props.id === id)).toBe(true);
    expect(tree.find((node) => node.props.id === 'placement-angle-error')?.props.children).toContain('decimal angle');
    expect(tree.filter((node) => node.props.children === placementModel(s).error)).toHaveLength(1);
    expect(input.props['aria-describedby']).toBe('placement-angle-help placement-status');
    expect(tree.find((node) => node.props.id === 'placement-status')?.type).toBe('output');
    expect(tree.find((node) => node.props.id === 'place-center')?.props).toMatchObject({
      type: 'button',
      disabled: true,
      'aria-describedby': 'placement-description placement-status',
    });
    expect(tree.find((node) => node.props.id === 'placement-cancel')?.type).toBe('button');
    const root = document.createElement('div');
    try {
      render(
        h(PlacementPanel, {
          model: placementModel(s),
          onAngle,
          onRotate: () => {},
          onPlace: () => {},
          onCancel: () => {},
        }),
        root,
      );
      const field = root.querySelector<HTMLInputElement>('#placement-angle')!;
      field.value = '12,5';
      field.dispatchEvent(new Event('input', { bubbles: true }));
      expect(onAngle).toHaveBeenCalledExactlyOnceWith('12,5');
    } finally {
      render(null, root);
    }
    expect(tree.some((node) => node.type === 'form')).toBe(false);
  });
});
