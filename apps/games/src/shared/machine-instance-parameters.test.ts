import { describe, expect, it } from 'vitest';
import { PARTS, isPart, type Kind, type Part } from './machine.ts';
import { instanceParameters, instanceParameterValue, validInstanceParameter } from './machine-instance-parameters.ts';
import { copyPart, partSignature } from './machine-part-settings.ts';
import { stretchable } from './machine-part-shape.ts';

const part = (kind: Kind): Part => ({ id: 'fixture', kind, x: 0, y: 0, a: 0 });

describe('W02 instance parameter registry', () => {
  it('describes only supported editable settings with valid defaults', () => {
    const editable: Kind[] = [];
    for (const kind of Object.keys(PARTS) as Kind[]) {
      const parameters = instanceParameters(kind);
      if (parameters.length) editable.push(kind);
      for (const parameter of parameters) {
        expect(validInstanceParameter(parameter, parameter.defaultValue)).toBe(true);
        expect(instanceParameterValue(part(kind), parameter)).toBe(parameter.defaultValue);
        expect(isPart({ ...part(kind), [parameter.key]: parameter.defaultValue })).toBe(true);
        expect(isPart({ ...part('ball'), [parameter.key]: parameter.defaultValue })).toBe(false);
      }
    }
    for (const kind of editable.filter(stretchable)) expect(instanceParameters(kind).at(-1)?.key).toBe('flip');
    expect(editable.filter((kind) => !stretchable(kind)).toSorted()).toEqual([
      'adjustableTimer',
      'beltFan',
      'beltGenerator',
      'bumpRunner',
      'camFollower',
      'cannon',
      'cyclingLift',
      'cyclingPusher',
      'dampedSpring',
      'deskLamp',
      'drumTreadmill',
      'gearDrive',
      'gearTorqueHeavy',
      'gearTorqueLight',
      'handCrank',
      'heavyFrictionClutch',
      'heavyWinch',
      'launchSpring',
      'liftingCarriage',
      'lightFrictionClutch',
      'lightWinch',
      'linearPusher',
      'manualSwitch',
      'pulleyDrive',
      'pulleyTorqueHeavy',
      'pulleyTorqueLight',
      'retractSpring',
      'reversibleWinch',
      'rigidLift',
      'runnerWheel',
      'slideCarriage',
      'softSpring',
      'stiffSpring',
      'switchedGear',
      'switchedPulley',
      'toyGun',
      'wallSocket',
      'windmill',
    ]);
  });

  it('preserves explicit false and numeric overrides without changing legacy fingerprints', () => {
    const timer = { ...part('adjustableTimer'), delayTicks: 12 };
    const manual = { ...part('manualSwitch'), switchOn: false };
    expect(instanceParameterValue(timer, instanceParameters(timer.kind)[0])).toBe(12);
    expect(instanceParameterValue(manual, instanceParameters(manual.kind)[0])).toBe(false);
    expect(copyPart(timer)).toEqual(timer);
    expect(copyPart(manual)).toEqual(manual);
    expect(partSignature(part('ball'))).toEqual(['fixture', 'ball', 0, 0, 0]);
    expect(partSignature(timer)).not.toEqual(partSignature(part(timer.kind)));
  });

  it('rejects nonfinite, fractional, wrongly typed and out-of-range input', () => {
    const timer = instanceParameters('adjustableTimer')[0];
    const manual = instanceParameters('manualSwitch')[0];
    for (const value of [NaN, Infinity, -1, 0, 601, 1.2, '12', null]) {
      expect(validInstanceParameter(timer, value)).toBe(false);
    }
    for (const value of [0, 1, 'false', null]) expect(validInstanceParameter(manual, value)).toBe(false);
  });
});
