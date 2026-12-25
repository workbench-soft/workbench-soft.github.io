// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, it } from 'vitest';
import { poseSnapshot } from '../../kinetic/precise-model.ts';
import type { Part } from '../../shared/machine.ts';
import { PrecisePanel } from './PrecisePanel.tsx';

const sent = 'Position change sent.';
const beam: Part = { id: 'a', kind: 'beam', x: 10, y: 20, a: 0 };
const show = (part: Part) =>
  act(() => render(<PrecisePanel pose={poseSnapshot(part)} enabled onApply={() => sent} locale="en" />, document.body));
const status = () => document.querySelector('#precise-status')?.textContent;

afterEach(() => render(null, document.body));

it('keeps the confirmation when the part arrives and clears it for another part', async () => {
  await show(beam);
  const x = document.querySelector<HTMLInputElement>('#precise-x')!;
  x.value = '15';
  await act(() => void x.dispatchEvent(new Event('input', { bubbles: true })));
  const submit = new Event('submit', { bubbles: true, cancelable: true });
  await act(() => void document.querySelector('#precise-edit')!.dispatchEvent(submit));
  expect(status()).toBe(sent);
  await show({ ...beam, x: 15 });
  expect(status()).toBe(sent);
  await show({ ...beam, id: 'b' });
  expect(status()).toBe('');
});
