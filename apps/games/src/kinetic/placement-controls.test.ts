// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { h, render } from 'preact';
import { PlacementPanel } from '../components/kinetic/PlacementPanel.tsx';
import { placementModel } from './placement-ui.ts';
import { placementState, setPlacementAngle } from './placement-test-support.ts';
import { libraryElements } from './library-vnode-test-support.ts';

const root = document.createElement('div');
afterEach(() => {
  render(null, root);
  root.remove();
});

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
    (input.props.onInput as (event: object) => void)({ currentTarget: { value: '12,5' } });
    expect(onAngle).toHaveBeenCalledExactlyOnceWith('12,5');
    expect(tree.some((node) => node.type === 'form')).toBe(false);
  });
  it('is accessible', async () => {
    const state = placementState();
    state.ghost = { x: 100, y: 200 };
    setPlacementAngle(state, '-');
    document.body.append(root);
    render(
      h(PlacementPanel, {
        model: placementModel(state),
        onAngle: () => {},
        onRotate: () => {},
        onPlace: () => {},
        onCancel: () => {},
      }),
      root,
    );
    await expect(document.body).toBeAccessible();
  });
});
