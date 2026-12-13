// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Pose } from '../../kinetic/spatial/inspector-fields.ts';
import { IDENTITY } from '../../kinetic/spatial/types.ts';
import { SpatialPosePanel } from './SpatialPosePanel.tsx';

const pose: Pose = { x: 10, y: 20, z: -30, q: IDENTITY };
const apply = vi.fn<(next: Pose) => boolean>();
const z = () => document.querySelector<HTMLInputElement>('#spatial-z')!;
afterEach(() => render(null, document.body));

describe('Spatial pose sent value', () => {
  beforeEach(() => {
    apply.mockReset().mockReturnValue(true);
    render(<SpatialPosePanel pose={pose} summary="" enabled onApply={apply} />, document.body);
    z().value = '-45';
    z().dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('keep a sent value while the room confirms it', () => {
    expect(apply).toHaveBeenCalledExactlyOnceWith({ ...pose, z: -45 });
    expect(z().value).toBe('-45');
    expect(z().getAttribute('aria-invalid')).toBe('false');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Spatial pose refused edit', () => {
  beforeEach(() => {
    apply.mockReset().mockReturnValue(false);
    render(<SpatialPosePanel pose={pose} summary="" enabled onApply={apply} />, document.body);
    z().value = '-45';
    z().dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('show the pose the room holds after the editor refuses an edit', () => {
    expect(apply).toHaveBeenCalledOnce();
    expect(z().value).toBe('-30');
    expect(z().getAttribute('aria-invalid')).toBe('false');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Spatial pose mistyped value', () => {
  beforeEach(() => {
    apply.mockReset();
    render(<SpatialPosePanel pose={pose} summary="" enabled onApply={apply} />, document.body);
    z().value = 'deep';
    z().dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('keep a mistyped value so the person can fix it', () => {
    expect(apply).not.toHaveBeenCalled();
    expect(z().value).toBe('deep');
    expect(z().getAttribute('aria-invalid')).toBe('true');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
