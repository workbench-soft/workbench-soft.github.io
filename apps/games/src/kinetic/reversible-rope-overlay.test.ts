import { describe, expect, it, vi } from 'vitest';
import { paintRope } from './rope-overlay.ts';
import { reversibleFixture } from '../shared/machine-reversible-winch-fixture.ts';
import { mechanicalRunIssue } from '../shared/machine-run-validation.ts';
import type { MachinePhase } from '../shared/machine-phase.ts';

function appearance(distance: number, phase: MachinePhase) {
  const design = reversibleFixture();
  design.parts[1].y = 100 + distance;
  const drawing = {
    save: vi.fn<CanvasRenderingContext2D['save']>(),
    restore: vi.fn<CanvasRenderingContext2D['restore']>(),
    beginPath: vi.fn<CanvasRenderingContext2D['beginPath']>(),
    stroke: vi.fn<CanvasRenderingContext2D['stroke']>(),
    moveTo: vi.fn<CanvasRenderingContext2D['moveTo']>(),
    quadraticCurveTo: vi.fn<CanvasRenderingContext2D['quadraticCurveTo']>(),
    setLineDash: vi.fn<CanvasRenderingContext2D['setLineDash']>(),
    strokeStyle: '',
    lineWidth: 0,
  };
  paintRope(drawing as unknown as CanvasRenderingContext2D, design.parts[0], design.parts[1], 160, 1, phase);
  return { drawing, design };
}

describe('W03 cable validity across edit and simulation', () => {
  it('shows moved-out-of-range editing geometry as invalid before Run', () => {
    const { drawing, design } = appearance(260, 'edit');
    expect(mechanicalRunIssue(design, -1)).toContain('stretched rope');
    expect(drawing.strokeStyle).toBe('#f08787');
    expect(drawing.setLineDash).toHaveBeenCalledWith([5, 4]);
  });

  it.each(['running', 'paused', 'victory', 'timeout'] as const)('accepts real payout in %s', (phase) => {
    const { drawing } = appearance(260, phase);
    expect(drawing.strokeStyle).toBe('#b5d7e6');
    expect(drawing.setLineDash).toHaveBeenCalledWith([]);
    expect(appearance(342, phase).drawing.strokeStyle).toBe('#f08787');
  });
});
