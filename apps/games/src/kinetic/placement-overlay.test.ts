import { beforeEach, describe, expect, it, vi } from 'vitest';
import { paintPlacementPreview } from './placement-overlay.ts';
import { placementState, setPlacementAngle } from './placement-test-support.ts';
import { shape } from './shape.ts';

vi.mock('./shape.ts', () => ({ shape: vi.fn<typeof shape>() }));
vi.mock('./snap-overlay.ts', () => ({ paintSnap: vi.fn<() => void>() }));
vi.mock('./visible-scene-centre.ts', () => ({ visibleSceneCentre: () => ({ x: 480, y: 220 }) }));
beforeEach(() => vi.clearAllMocks());
function fixture() {
  const s = placementState();
  const drawing = {
    save: vi.fn<() => void>(),
    restore: vi.fn<() => void>(),
    translate: vi.fn<(x: number, y: number) => void>(),
    rotate: vi.fn<(angle: number) => void>(),
    setLineDash: vi.fn<(segments: number[]) => void>(),
    strokeRect: vi.fn<(x: number, y: number, w: number, h: number) => void>(),
    setTransform: vi.fn<(...values: number[]) => void>(),
    fillRect: vi.fn<(...values: number[]) => void>(),
    measureText: vi.fn<(text: string) => { width: number }>(() => ({ width: 150 })),
    fillText: vi.fn<(text: string, x: number, y: number) => void>(),
    font: '',
  };
  Object.assign(s, { g: drawing as unknown as CanvasRenderingContext2D });
  return { s, drawing };
}

describe('Readable placement ghost', () => {
  it('draws the chosen orientation and labelled dimensions at a constant CSS text size in 3D', () => {
    const { s, drawing } = fixture();
    setPlacementAngle(s, '90');
    s.orbit = true;
    s.scale = 0.15;
    paintPlacementPreview(s);
    expect(shape).toHaveBeenCalledWith(
      s,
      expect.objectContaining({ kind: 'ramp', x: 480, y: 220, a: Math.PI / 2 }),
      0.55,
    );
    expect(drawing.rotate).toHaveBeenCalledWith(Math.PI / 2);
    expect(drawing.font).toBe('12px system-ui');
    expect(drawing.setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
    expect(drawing.fillText).toHaveBeenCalledWith('✓ Ready', expect.any(Number), expect.any(Number));
    expect(drawing.fillText).toHaveBeenCalledWith('150 × 16 px · 90°', expect.any(Number), expect.any(Number));
  });
  it('labels an invalid ghost with words and a symbol, while hiding it during a run or pinch', () => {
    const { s, drawing } = fixture();
    s.phase = 'paused';
    paintPlacementPreview(s);
    expect(drawing.fillText).toHaveBeenCalledWith('× Cannot place', expect.any(Number), expect.any(Number));
    const count = vi.mocked(shape).mock.calls.length;
    s.running = true;
    paintPlacementPreview(s);
    s.running = false;
    s.touch.consumed = true;
    paintPlacementPreview(s);
    expect(shape).toHaveBeenCalledTimes(count);
  });
});
