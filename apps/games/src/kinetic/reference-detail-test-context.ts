import { vi } from 'vitest';

export function graphics() {
  const labels: string[][] = [];
  const fake = {
    fillStyle: '',
    strokeStyle: '',
    save: vi.fn<CanvasRenderingContext2D['save']>(),
    restore: vi.fn<CanvasRenderingContext2D['restore']>(),
    translate: vi.fn<CanvasRenderingContext2D['translate']>(),
    rotate: vi.fn<CanvasRenderingContext2D['rotate']>(),
    beginPath: vi.fn<CanvasRenderingContext2D['beginPath']>(),
    moveTo: vi.fn<CanvasRenderingContext2D['moveTo']>(),
    quadraticCurveTo: vi.fn<CanvasRenderingContext2D['quadraticCurveTo']>(),
    setLineDash: vi.fn<CanvasRenderingContext2D['setLineDash']>(),
    lineTo: vi.fn<CanvasRenderingContext2D['lineTo']>(),
    roundRect: vi.fn<CanvasRenderingContext2D['roundRect']>(),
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
