// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, it } from 'vitest';
import type { Pose } from '../../kinetic/spatial/inspector-fields.ts';
import { IDENTITY } from '../../kinetic/spatial/types.ts';
import { SpatialPosePanel } from './SpatialPosePanel.tsx';

const pose: Pose = { x: 10, y: 20, z: 0, q: IDENTITY };
const show = (depth: number, enabled: boolean) =>
  act(() =>
    render(
      <SpatialPosePanel pose={{ ...pose, z: depth }} summary="" enabled={enabled} onApply={() => true} />,
      document.body,
    ),
  );
const field = () => document.querySelector<HTMLInputElement>('#spatial-z')!;

afterEach(() => render(null, document.body));

it('keeps the focus while a step is saved and takes the new value', async () => {
  await show(0, true);
  const before = field();
  before.focus();
  await show(12, false);
  expect(field()).toBe(before);
  expect(document.activeElement).toBe(before);
  expect(before.value).toBe('12');
  expect(before.readOnly).toBe(true);
  await show(12, true);
  expect(before.readOnly).toBe(false);
  await expect(document.body).toBeAccessible();
});
