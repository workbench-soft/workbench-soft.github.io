import { describe, expect, it } from 'vitest';
import { PARTS, type Kind } from './machine.ts';
import { mechanismContract } from './machine-catalog-contract.ts';
import { defaultOrientation, mechanismActions, ROTATION_STEP } from './machine-mechanism-actions.ts';
import { instanceParameters } from './machine-instance-parameters.ts';

describe('W02 mechanism orientation and action capabilities', () => {
  it('preserves existing placement orientation and 15 degree rotation increments', () => {
    for (const kind of Object.keys(PARTS) as Kind[]) {
      const expected = { ramp: 0.3, cyclingLift: -Math.PI / 2, camFollower: -Math.PI / 2 };
      expect(defaultOrientation(kind)).toBe(expected[kind as keyof typeof expected] ?? 0);
      expect(mechanismContract(kind).orientation).toEqual({
        default: defaultOrientation(kind),
        step: ROTATION_STEP,
        unit: 'rad',
      });
    }
    expect(ROTATION_STEP).toBeCloseTo(Math.PI / 12);
  });

  it('exposes parameter scopes and run actions without granting edit permissions', () => {
    for (const kind of Object.keys(PARTS) as Kind[]) {
      const actions = mechanismActions(kind);
      expect(actions.edit).toContain('rotate');
      expect(actions.settings).toEqual(
        instanceParameters(kind).map((parameter) => ({
          key: parameter.key,
          scope: parameter.kind === 'number' ? 'sandbox' : 'mission-and-sandbox',
        })),
      );
      expect(actions.run).toEqual(kind === 'manualSwitch' ? ['run-switch'] : []);
      expect(mechanismContract(kind).actions).toEqual(actions);
    }
  });
});
