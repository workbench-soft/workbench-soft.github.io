// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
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

let before: HTMLInputElement;

describe('Spatial position field while a step is saved', () => {
  beforeEach(async () => {
    await show(0, true);
    before = field();
    before.focus();
    await show(12, false);
  });

  it('keeps the focus, takes the new value and turns read-only', () => {
    expect(field()).toBe(before);
    expect(document.activeElement).toBe(before);
    expect(before.value).toBe('12');
    expect(before.readOnly).toBe(true);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Spatial position field after a step is saved', () => {
  beforeEach(async () => {
    await show(0, true);
    before = field();
    before.focus();
    await show(12, false);
    await show(12, true);
  });

  it('can be edited again', () => {
    expect(before.readOnly).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
