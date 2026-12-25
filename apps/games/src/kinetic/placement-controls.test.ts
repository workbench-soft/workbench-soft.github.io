// @vitest-environment jsdom
import { h, render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PlacementPanel } from '../components/kinetic/PlacementPanel.tsx';
import { placementModel, type PlacementModel } from './placement-ui.ts';
import { placementState, setPlacementAngle } from './placement-test-support.ts';

const onAngle = vi.fn<(text: string) => void>();
const show = (model: PlacementModel) =>
  render(
    h(PlacementPanel, { model, onAngle, onRotate: () => {}, onPlace: () => {}, onCancel: () => {} }),
    document.body,
  );
const byId = (id: string) => document.getElementById(id);
const angle = () => document.querySelector<HTMLInputElement>('#placement-angle')!;
const describedBy = (id: string) => byId(id)?.getAttribute('aria-describedby');
let model: PlacementModel;

function unfinishedAngle(connected: boolean) {
  const s = placementState();
  s.ghost = { x: 100, y: 200 };
  s.connected = connected;
  setPlacementAngle(s, '-');
  return placementModel(s);
}

beforeEach(() => onAngle.mockClear());
afterEach(() => render(null, document.body));

describe('Placement controls offline with an unfinished angle', () => {
  beforeEach(() => {
    model = unfinishedAngle(false);
    show(model);
  });

  it('keeps a distinct connection restriction visible', () => {
    expect(byId('placement-status')?.textContent).toContain('Reconnect');
    expect(byId('placement-angle-error')?.textContent).toContain('decimal angle');
    expect(describedBy('placement-angle')).toContain('placement-angle-error');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Placement controls with an unfinished angle', () => {
  beforeEach(() => {
    model = unfinishedAngle(true);
    show(model);
  });

  it('links the invalid input to its label, help and one visible error', () => {
    expect(angle().tagName).toBe('INPUT');
    expect([angle().type, angle().inputMode, angle().value]).toEqual(['text', 'decimal', '-']);
    expect(angle().getAttribute('aria-invalid')).toBe('true');
    expect(document.querySelector('label')?.htmlFor).toBe('placement-angle');
    expect(describedBy('placement-angle')).toBe('placement-angle-help placement-status');
    for (const id of describedBy('placement-angle')!.split(' ')) expect(byId(id)).not.toBeNull();
    expect(byId('placement-angle-error')?.textContent).toContain('decimal angle');
    expect(document.body.textContent?.split(model.error!)).toHaveLength(2);
    expect(byId('placement-status')?.tagName).toBe('OUTPUT');
  });

  it('blocks the placement without a form', () => {
    const place = document.querySelector<HTMLButtonElement>('#place-center');
    expect([place?.type, place?.disabled]).toEqual(['button', true]);
    expect(describedBy('place-center')).toBe('placement-description placement-status');
    expect(document.querySelector<HTMLButtonElement>('#placement-cancel')?.type).toBe('button');
    expect(document.querySelector('form')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Placement controls while a person types an angle', () => {
  beforeEach(() => {
    show(unfinishedAngle(true));
    angle().value = '12,5';
    angle().dispatchEvent(new Event('input', { bubbles: true }));
  });

  it('reports the text once', () => {
    expect(onAngle).toHaveBeenCalledExactlyOnceWith('12,5');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
