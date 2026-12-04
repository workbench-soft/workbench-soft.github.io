import { describe, expect, it } from 'vitest';
import { selectionDetails } from './selection-model.ts';
import type { Part } from '../shared/machine.ts';

const base = { id: 'part', x: 300, y: 300, a: 0 };

function movement(part: Part) {
  return selectionDetails(part)?.movement;
}

describe('W02 effective mechanical inspector summaries', () => {
  it('shows configured values rather than stale catalog defaults', () => {
    expect(movement({ ...base, kind: 'gearDrive', driveSpeed: -4 })).toContain('-4 rad/s');
    expect(movement({ ...base, kind: 'gearTorqueHeavy', driveTorque: 80 })).toContain('80 N m');
    const spring = movement({ ...base, kind: 'softSpring', springFrequency: 4, springDamping: 0 });
    expect(spring).toContain('4 Hz, damping 0');
    const winch = movement({ ...base, kind: 'heavyWinch', winchSpeed: 20, winchForce: 50 });
    expect(winch).toContain('20 px/s, 50 N');
    expect(movement({ ...base, kind: 'linearPusher', slideTravel: 80 })).toContain('80 px travel');
  });
});
