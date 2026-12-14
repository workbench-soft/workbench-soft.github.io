// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { PlacementPanel } from '../components/kinetic/PlacementPanel.tsx';
import { placementModel } from './placement-ui.ts';
import { placementState, setPlacementAngle } from './placement-test-support.ts';

afterEach(() => render(null, document.body));

function mount(s: ReturnType<typeof placementState>, onAngle: (text: string) => void = () => {}) {
  render(
    h(PlacementPanel, {
      model: placementModel(s),
      onAngle,
      onRotate: () => {},
      onPlace: () => {},
      onCancel: () => {},
    }),
    document.body,
  );
}

describe('Native placement controls and error descriptions', () => {
  it('keeps a distinct connection restriction visible alongside an unfinished angle', () => {
    const s = placementState();
    s.ghost = { x: 100, y: 200 };
    s.connected = false;
    setPlacementAngle(s, '-');
    mount(s);
    expect(document.querySelector('#placement-status')?.textContent).toContain('Reconnect');
    expect(document.querySelector('#placement-angle-error')?.textContent).toContain('decimal angle');
    expect(document.querySelector('#placement-angle')?.getAttribute('aria-describedby')).toContain(
      'placement-angle-error',
    );
  });

  it('links invalid numeric input to its label, help and visible error without a form submit', async () => {
    const s = placementState();
    s.ghost = { x: 100, y: 200 };
    setPlacementAngle(s, '-');
    const onAngle = vi.fn<(text: string) => void>();
    mount(s, onAngle);
    const input = document.querySelector<HTMLInputElement>('#placement-angle')!;
    expect(input.type).toBe('text');
    expect(input.getAttribute('inputmode')).toBe('decimal');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.value).toBe('-');
    expect(document.querySelector('label[for="placement-angle"]')).not.toBeNull();
    const describedBy = input.getAttribute('aria-describedby')!;
    for (const id of describedBy.split(' ')) expect(document.getElementById(id)).not.toBeNull();
    expect(document.querySelector('#placement-angle-error')?.textContent).toContain('decimal angle');
    expect(document.querySelectorAll('#placement-angle-error')).toHaveLength(1);
    expect(describedBy).toBe('placement-angle-help placement-status');
    expect(document.querySelector('#placement-status')?.tagName).toBe('OUTPUT');
    const place = document.querySelector<HTMLButtonElement>('#place-center')!;
    expect(place.disabled).toBe(true);
    expect(place.getAttribute('aria-describedby')).toBe('placement-description placement-status');
    expect(document.querySelector('#placement-cancel')?.tagName).toBe('BUTTON');
    await act(() => {
      input.value = '12,5';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(onAngle).toHaveBeenCalledExactlyOnceWith('12,5');
    expect(document.querySelector('form')).toBeNull();
  });
});
