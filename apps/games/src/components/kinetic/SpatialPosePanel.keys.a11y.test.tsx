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

describe('Spatial pose keyboard steps', () => {
  beforeEach(() => {
    apply.mockReset().mockReturnValue(true);
    render(<SpatialPosePanel pose={pose} summary="" enabled gridStep={24} onApply={apply} />, document.body);
    document
      .querySelector<HTMLInputElement>('#spatial-z')!
      .dispatchEvent(Object.assign(new Event('keydown', { bubbles: true, cancelable: true }), { key: 'ArrowUp' }));
    document
      .querySelector<HTMLInputElement>('#spatial-yaw')!
      .dispatchEvent(Object.assign(new Event('keydown', { bubbles: true, cancelable: true }), { key: 'ArrowDown' }));
  });

  it('steps coordinates on the selected grid and angles by fifteen degrees', () => {
    expect(z().value).toBe('-6');
    expect(apply).toHaveBeenNthCalledWith(1, { ...pose, z: -6 });
    expect(document.querySelector<HTMLInputElement>('#spatial-yaw')!.value).toBe('-15');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Spatial pose keyboard step payload', () => {
  beforeEach(() => {
    apply.mockReset().mockReturnValue(true);
    render(<SpatialPosePanel pose={pose} summary="" enabled gridStep={24} onApply={apply} />, document.body);
    document
      .querySelector<HTMLInputElement>('#spatial-yaw')!
      .dispatchEvent(Object.assign(new Event('keydown', { bubbles: true, cancelable: true }), { key: 'ArrowDown' }));
    render(null, document.body);
    render(<SpatialPosePanel pose={apply.mock.calls[0]![0]} summary="" enabled onApply={apply} />, document.body);
  });

  it('sends a pose whose yaw reads back as fifteen degrees down', () => {
    expect(document.querySelector<HTMLInputElement>('#spatial-yaw')!.value).toBe('-15');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
