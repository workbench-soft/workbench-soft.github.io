// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Pose } from '../../kinetic/spatial/inspector-fields.ts';
import { IDENTITY } from '../../kinetic/spatial/types.ts';
import { readField } from '../../kinetic/spatial/inspector-fields.ts';
import { preciseCopy } from '../../kinetic/precise-copy.ts';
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

  it('keeps fields focusable but read-only while the previous edit is saving', async () => {
    const apply = vi.fn<(next: Pose) => boolean>().mockReturnValue(true);
    const reason = preciseCopy('en').saving;
    render(<SpatialPosePanel pose={pose} summary="" enabled saveBlocked={reason} onApply={apply} />, document.body);
    const field = document.querySelector<HTMLInputElement>('#spatial-z')!;
    expect(field.readOnly).toBe(true);
    expect(field.disabled).toBe(false);
    expect(field.getAttribute('aria-describedby')).toBe('spatial-pose-save-status');
    expect(document.getElementById('spatial-pose-save-status')?.textContent?.trim()).toBe(reason);
    type('#spatial-z', '-45');
    expect(field.value).toBe('-30');
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(apply).not.toHaveBeenCalled();
    await expect(document.body).toBeAccessible();
    render(<SpatialPosePanel pose={pose} summary="" enabled onApply={apply} />, document.body);
    expect(field.readOnly).toBe(false);
    type('#spatial-z', '-45');
    expect(apply).toHaveBeenCalledExactlyOnceWith({ ...pose, z: -45 });
  });

  it('steps coordinates on the selected grid and angles by fifteen degrees', () => {
    const apply = vi.fn<(next: Pose) => boolean>().mockReturnValue(true);
    render(<SpatialPosePanel pose={pose} summary="" enabled gridStep={24} onApply={apply} />, document.body);
    const key = (id: string, value: string) => {
      const field = document.querySelector<HTMLInputElement>(id)!;
      field.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true }));
      return field.value;
    };
    expect(key('#spatial-z', 'ArrowUp')).toBe('-6');
    expect(apply).toHaveBeenLastCalledWith({ ...pose, z: -6 });
    expect(key('#spatial-yaw', 'ArrowDown')).toBe('-15');
    expect(readField(apply.mock.calls[1][0], 'yaw')).toBe(-15);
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
