import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { duplicateGroup } from './machine-group-fixture.ts';
import { part } from './machine-puzzle-builder.ts';
import { isPart, type Blueprint, type Part } from './machine.ts';

describe('Group instance settings preservation', () => {
  it('retains all supported mechanical and electrical settings instead of catalogue defaults', () => {
    const parts: Part[] = [
      { ...part('drive', 'gearDrive', 100, 100, 0.3), driveSpeed: -2 },
      { ...part('torque', 'gearTorqueHeavy', 100, 200), driveTorque: 60 },
      { ...part('spring', 'softSpring', 200, 100), springFrequency: 5, springDamping: 0.8 },
      { ...part('slide', 'linearPusher', 300, 100), slideSpeed: 50, slideForce: 80, slideTravel: 70 },
      { ...part('winch', 'heavyWinch', 400, 100), winchSpeed: 80, winchForce: 90, winchMinimum: 120 },
      { ...part('clutch', 'lightFrictionClutch', 500, 100), clutchTorque: 8 },
      { ...part('timer', 'adjustableTimer', 600, 100), delayTicks: 12 },
      { ...part('switch', 'manualSwitch', 700, 100), switchOn: true },
    ];
    expect(parts.every(isPart)).toBe(true);
    const design: Blueprint = { parts: structuredClone(parts), links: [] };
    expect(applyEdit(design, -1, duplicateGroup(parts, -10, 20))).toBe(true);
    expect(design.parts.slice(parts.length)).toEqual(
      parts.map((p) => ({ ...p, id: 'copy-' + p.id, x: p.x - 10, y: p.y + 20 })),
    );
    expect(design.parts[parts.length]).not.toBe(parts[0]);
  });
});
