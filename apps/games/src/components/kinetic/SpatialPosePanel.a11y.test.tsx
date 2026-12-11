// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Pose } from '../../kinetic/spatial/inspector-fields.ts';
import { IDENTITY } from '../../kinetic/spatial/types.ts';
import { SpatialPosePanel } from './SpatialPosePanel.tsx';

const pose: Pose = { x: 10, y: 20, z: -30, q: IDENTITY };
afterEach(() => render(null, document.body));

function type(id: string, value: string) {
  const field = document.querySelector<HTMLInputElement>(id)!;
  field.value = value;
  field.dispatchEvent(new Event('change', { bubbles: true }));
  return field;
}

describe('Spatial pose fields', () => {
  it('keep a sent value while the room confirms it', async () => {
    const apply = vi.fn<(next: Pose) => boolean>().mockReturnValue(true);
    render(<SpatialPosePanel pose={pose} summary="" enabled onApply={apply} />, document.body);
    const field = type('#spatial-z', '-45');
    expect(apply).toHaveBeenCalledExactlyOnceWith({ ...pose, z: -45 });
    expect(field.value).toBe('-45');
    expect(field.getAttribute('aria-invalid')).toBe('false');
    await expect(document.body).toBeAccessible();
  });

  it('show the pose the room holds after the editor refuses an edit', async () => {
    const apply = vi.fn<(next: Pose) => boolean>().mockReturnValue(false);
    render(<SpatialPosePanel pose={pose} summary="" enabled onApply={apply} />, document.body);
    const field = type('#spatial-z', '-45');
    expect(apply).toHaveBeenCalledOnce();
    expect(field.value).toBe('-30');
    expect(field.getAttribute('aria-invalid')).toBe('false');
    await expect(document.body).toBeAccessible();
  });

  it('keep a mistyped value so the person can fix it', () => {
    const apply = vi.fn<(next: Pose) => boolean>();
    render(<SpatialPosePanel pose={pose} summary="" enabled onApply={apply} />, document.body);
    const field = type('#spatial-z', 'deep');
    expect(apply).not.toHaveBeenCalled();
    expect(field.value).toBe('deep');
    expect(field.getAttribute('aria-invalid')).toBe('true');
  });
});
