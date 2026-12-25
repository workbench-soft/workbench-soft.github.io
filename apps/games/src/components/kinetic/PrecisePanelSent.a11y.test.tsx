// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { poseSnapshot } from '../../kinetic/precise-model.ts';
import type { Part } from '../../shared/machine.ts';
import { PrecisePanel } from './PrecisePanel.tsx';

const sent = 'Position change sent.';
const beam: Part = { id: 'a', kind: 'beam', x: 10, y: 20, a: 0 };
const show = (part: Part) =>
  act(() => render(<PrecisePanel pose={poseSnapshot(part)} enabled onApply={() => sent} locale="en" />, document.body));
const status = () => document.querySelector('#precise-status')?.textContent;

afterEach(() => render(null, document.body));

const sendChange = async () => {
  await show(beam);
  const x = document.querySelector<HTMLInputElement>('#precise-x')!;
  x.value = '15';
  await act(() => void x.dispatchEvent(new Event('input', { bubbles: true })));
  const submit = new Event('submit', { bubbles: true, cancelable: true });
  await act(() => void document.querySelector('#precise-edit')!.dispatchEvent(submit));
};

describe('Precise panel after a position is sent', () => {
  beforeEach(async () => {
    await sendChange();
  });

  it('confirms that the change was sent', () => {
    expect(status()).toBe(sent);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Precise panel after the moved part arrives', () => {
  beforeEach(async () => {
    await sendChange();
    await show({ ...beam, x: 15 });
  });

  it('keeps the confirmation', () => {
    expect(status()).toBe(sent);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Precise panel after another part is selected', () => {
  beforeEach(async () => {
    await sendChange();
    await show({ ...beam, x: 15 });
    await show({ ...beam, id: 'b' });
  });

  it('clears the confirmation', () => {
    expect(status()).toBe('');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
