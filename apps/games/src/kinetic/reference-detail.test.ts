import { describe, expect, it, vi } from 'vitest';
import { PARTS } from '../shared/machine.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';
import { modelFasteners } from './model-fasteners.ts';
import { paintFasteners, paintMotorMark } from './reference-detail.ts';
import { paintAcceleratedLabel } from './accelerated-labels.ts';
import { mechanismDetail } from './mechanism-detail.ts';

function graphics() {
  const labels: string[][] = [];
  const fake = {
    fillStyle: '',
    strokeStyle: '',
    save: vi.fn<CanvasRenderingContext2D['save']>(),
    restore: vi.fn<CanvasRenderingContext2D['restore']>(),
    translate: vi.fn<CanvasRenderingContext2D['translate']>(),
    rotate: vi.fn<CanvasRenderingContext2D['rotate']>(),
    beginPath: vi.fn<CanvasRenderingContext2D['beginPath']>(),
    ellipse: vi.fn<CanvasRenderingContext2D['ellipse']>(),
    arc: vi.fn<CanvasRenderingContext2D['arc']>(),
    fill: vi.fn<CanvasRenderingContext2D['fill']>(),
    stroke: vi.fn<CanvasRenderingContext2D['stroke']>(),
    fillRect: vi.fn<CanvasRenderingContext2D['fillRect']>(),
    strokeText: vi.fn<CanvasRenderingContext2D['strokeText']>((label) => {
      labels.push([label, fake.strokeStyle]);
    }),
    fillText: vi.fn<CanvasRenderingContext2D['fillText']>((label) => {
      labels.push([label, fake.fillStyle]);
    }),
  };
  return { fake, g: fake as unknown as CanvasRenderingContext2D, labels };
}

describe('Reference Canvas details', () => {
  it('shares nominal anchors for tracks, walls and circuit posts', () => {
    expect(modelFasteners('timber')).toEqual([
      [-66, 0],
      [66, 0],
    ]);
    expect(modelFasteners('wall')).toEqual([
      [0, 66],
      [0, -66],
    ]);
    expect(modelFasteners('andGate')).toEqual([
      [-24, -14],
      [24, -14],
    ]);
    expect(modelFasteners('ball')).toEqual([]);
  });

  it('scales both fastener anchors and their head dimensions with a stretched track', () => {
    const { g, fake } = graphics();
    const p = { ...part('rail', 'rail', 0, 0), size: 300 };
    paintFasteners(g, p, shapedSpec(p));
    expect(fake.ellipse).toHaveBeenNthCalledWith(1, -132, 0, 5.2, 2.6, 0, 0, Math.PI * 2);
    expect(fake.ellipse).toHaveBeenNthCalledWith(3, 132, 0, 5.2, 2.6, 0, 0, Math.PI * 2);
    expect(fake.save).toHaveBeenCalledTimes(1);
    expect(fake.restore).toHaveBeenCalledTimes(1);
  });

  it('places circuit terminals below the label in Canvas coordinates', () => {
    const { g, fake } = graphics();
    const p = part('gate', 'andGate', 0, 0);
    paintFasteners(g, p, PARTS.andGate);
    expect(fake.ellipse).toHaveBeenNthCalledWith(1, -24, 14, 2.6, 2.6, 0, 0, Math.PI * 2);
    expect(fake.ellipse).toHaveBeenNthCalledWith(3, 24, 14, 2.6, 2.6, 0, 0, Math.PI * 2);
  });

  it('draws three spokes, a rim and a hub for the motor wheel', () => {
    const { g, fake } = graphics();
    const p = part('wheel', 'wheel', 0, 0);
    paintMotorMark(g, p, PARTS.wheel);
    expect(fake.fillRect).toHaveBeenCalledTimes(3);
    expect(fake.rotate).toHaveBeenCalledTimes(3);
    expect(fake.arc).toHaveBeenNthCalledWith(1, 0, 0, PARTS.wheel.w / 2 - 3, 0, Math.PI * 2);
    expect(fake.arc).toHaveBeenNthCalledWith(2, 0, 0, 7, 0, Math.PI * 2);
    expect(fake.restore).toHaveBeenCalledTimes(1);
  });

  it('preserves the motor-arm cue without adding wheel spokes', () => {
    const { g, fake } = graphics();
    const p = part('paddle', 'paddle', 0, 0);
    paintMotorMark(g, p, PARTS.paddle);
    expect(fake.fillRect).toHaveBeenCalledExactlyOnceWith(8, -2, PARTS.paddle.w * 0.26, 4);
    expect(fake.rotate).not.toHaveBeenCalled();
  });

  it('uses the same opaque outlined circuit label in Canvas and accelerated views', () => {
    const flat = graphics();
    const gpu = graphics();
    const p = part('gate', 'andGate', 10, 20);
    mechanismDetail(flat.g, p, false);
    paintAcceleratedLabel(gpu.g, p);
    const expected = [
      ['AND', '#0c1420'],
      ['AND', '#f4f8ff'],
    ];
    expect(flat.labels).toEqual(expected);
    expect(gpu.labels).toEqual(expected);
    expect(flat.fake.restore).toHaveBeenCalledTimes(flat.fake.save.mock.calls.length);
    expect(gpu.fake.restore).toHaveBeenCalledTimes(gpu.fake.save.mock.calls.length);
    expect(gpu.fake.translate).toHaveBeenCalledWith(10, 20);
  });
});
