import { describe, expect, it } from 'vitest';
import { setup } from './viewport-fixture';

describe('Animated viewport integration', () => {
  it('moves the stage smoothly without resizing the raster', () => {
    const { api, frames, stage, labels, step } = setup(false);
    api.setWheelMode('pan');
    api.wheelNavigation({ clientX: 510, clientY: 370, deltaMode: 0, deltaX: 0, deltaY: -80 }, 0);
    expect(api.state().viewY).toBe(100);
    step();
    expect(api.state().viewY).toBeGreaterThan(100);
    expect(api.state().viewY).toBeLessThan(180);
    expect(frames.size).toBe(1);
    for (let i = 0; i < 60 && frames.size; i++) step();
    expect(api.state().viewY).toBeCloseTo(180);
    expect(frames.size).toBe(0);
    expect(stage.style).toMatchObject({ width: '960px', height: '600px' });
    expect(labels.rasterSurface.style).toMatchObject({ width: '960px', height: '600px' });
  });

  it('stops pending scroll when fitting or zooming', () => {
    const { api, frames, step } = setup(false);
    api.setWheelMode('pan');
    const wheel = { clientX: 510, clientY: 370, deltaMode: 0, deltaX: 0, deltaY: -80 };
    api.wheelNavigation(wheel, 0);
    step();
    api.fit();
    expect(frames.size).toBe(0);
    expect(api.state().viewY).toBe(100);
    api.wheelNavigation(wheel, 250);
    step();
    const anchor = api.point(wheel);
    api.wheelNavigation({ ...wheel, ctrlKey: true }, 270);
    step();
    expect(api.point(wheel).x).toBeCloseTo(anchor.x);
    expect(api.point(wheel).y).toBeCloseTo(anchor.y);
    expect(frames.size).toBe(0);
  });
});
