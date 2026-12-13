// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Pose } from '../../kinetic/spatial/inspector-fields.ts';
import { IDENTITY } from '../../kinetic/spatial/types.ts';
import { preciseCopy } from '../../kinetic/precise-copy.ts';
import { SpatialPosePanel } from './SpatialPosePanel.tsx';

const pose: Pose = { x: 10, y: 20, z: -30, q: IDENTITY };
const reason = preciseCopy('en').saving;
const apply = vi.fn<(next: Pose) => boolean>();
apply.mockReturnValue(true);
const z = () => document.querySelector<HTMLInputElement>('#spatial-z')!;
afterEach(() => render(null, document.body));

describe('Spatial pose fields while saving', () => {
  beforeEach(() => {
    render(<SpatialPosePanel pose={pose} summary="" enabled saveBlocked={reason} onApply={apply} />, document.body);
  });

  it('keeps fields focusable but read-only while the previous edit is saving', () => {
    expect(z().readOnly).toBe(true);
    expect(z().disabled).toBe(false);
    expect(z().getAttribute('aria-describedby')).toBe('spatial-pose-save-status');
    expect(document.getElementById('spatial-pose-save-status')?.textContent).toBe(reason);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Spatial pose edits while saving', () => {
  beforeEach(() => {
    apply.mockClear();
    render(<SpatialPosePanel pose={pose} summary="" enabled saveBlocked={reason} onApply={apply} />, document.body);
    z().value = '-45';
    z().dispatchEvent(new Event('change', { bubbles: true }));
    document
      .querySelector<HTMLInputElement>('#spatial-z')!
      .dispatchEvent(Object.assign(new Event('keydown', { bubbles: true }), { key: 'ArrowUp' }));
  });

  it('ignores typing and arrow keys while saving', () => {
    expect(z().value).toBe('-30');
    expect(apply).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Spatial pose edit after saving', () => {
  beforeEach(() => {
    apply.mockClear();
    render(<SpatialPosePanel pose={pose} summary="" enabled saveBlocked={reason} onApply={apply} />, document.body);
    z().value = '-45';
    z().dispatchEvent(new Event('change', { bubbles: true }));
    document
      .querySelector<HTMLInputElement>('#spatial-z')!
      .dispatchEvent(Object.assign(new Event('keydown', { bubbles: true }), { key: 'ArrowUp' }));
    render(<SpatialPosePanel pose={pose} summary="" enabled onApply={apply} />, document.body);
    z().value = '-45';
    z().dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('accepts the edit once saving ends', () => {
    expect(z().readOnly).toBe(false);
    expect(apply).toHaveBeenCalledExactlyOnceWith({ ...pose, z: -45 });
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
