import { describe, expect, it } from 'vitest';
import { isPart, PARTS, type Blueprint, type Kind, type Part } from './machine.ts';
import { instanceParameters, instanceParameterValue } from './machine-instance-parameters.ts';
import { copyPart, partSignature } from './machine-part-settings.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { physicalSpecError } from './machine-physical-parameters.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { applyEdit } from './machine-commands.ts';

const part = (kind: Kind): Part => ({ id: 'clutch', kind, x: 400, y: 300, a: 0 });
const variants = ['lightFrictionClutch', 'heavyFrictionClutch'] as const;

describe('W03 friction clutch parameters', () => {
  it.each(variants)('shares validated physical and editable defaults for %s', (kind) => {
    const spec = PARTS[kind];
    const [parameter] = instanceParameters(kind);
    expect(instanceParameters(kind)).toHaveLength(1);
    expect(parameter).toMatchObject({
      key: 'clutchTorque',
      kind: 'number',
      label: 'Maximum clutch torque per belt (N m)',
      unit: 'N m',
      min: 0.5,
      max: 120,
      defaultValue: spec.clutchTorque,
    });
    expect(instanceParameterValue(part(kind), parameter)).toBe(spec.clutchTorque);
    expect(physicalSpecError(spec)).toBeUndefined();
    for (const clutchTorque of [0.5, 1, 25.5, 120]) expect(isPart({ ...part(kind), clutchTorque })).toBe(true);
    for (const clutchTorque of [0, 0.49, 120.01, Infinity, NaN, '4', null]) {
      expect(isPart({ ...part(kind), clutchTorque })).toBe(false);
    }
  });

  it('preserves the setting through copying and structural recovery in an append-only signature slot', () => {
    const configured = { ...part('lightFrictionClutch'), clutchTorque: 12.5 };
    const design: Blueprint = { parts: [configured], links: [] };
    expect(copyPart(configured)).toEqual(configured);
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
    expect(partSignature(configured)).toEqual(['clutch', configured.kind, 400, 300, 0, ...Array(12).fill(null), 12.5]);
    expect(partSignature(part('beltClutch'))).toEqual(['clutch', 'beltClutch', 400, 300, 0]);
    expect(partSignature({ ...part('gearDrive'), driveSpeed: -4 })).toEqual([
      'clutch',
      'gearDrive',
      400,
      300,
      0,
      null,
      null,
      -4,
    ]);
    expect(isPart({ ...part('beltClutch'), clutchTorque: 4 })).toBe(false);
    expect(isPart({ ...part('pulleyDrive'), clutchTorque: 4 })).toBe(false);
    expect(PARTS.beltClutch.clutchTorque).toBeUndefined();
  });

  it('allows workshop edits while rejecting forged mission overrides', () => {
    const configured = { ...part('heavyFrictionClutch'), clutchTorque: 1 };
    const design: Blueprint = { parts: [], links: [] };
    expect(applyEdit(design, -1, { t: 'put', part: configured })).toBe(true);
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
    expect(mechanicalRunIssue(design, 0)).toContain('Custom clutch torque');
    expect(applyEdit({ parts: [], links: [] }, 0, { t: 'put', part: configured })).toBe(false);
  });

  it('rejects invalid catalog torque and an unbounded or powered clutch configuration', () => {
    for (const clutchTorque of [0, 121, Infinity, NaN]) {
      expect(physicalSpecError({ ...PARTS.lightFrictionClutch, clutchTorque })).toBe('clutchTorque');
    }
    expect(physicalSpecError({ ...PARTS.pulleySmall, clutchTorque: 4 })).toBe('clutchTorque coupling');
    expect(physicalSpecError({ ...PARTS.lightFrictionClutch, drive: 3 })).toBe('clutch configuration');
    expect(physicalSpecError({ ...PARTS.lightFrictionClutch, transmission: 'gear' })).toBe('clutch configuration');
    expect(physicalSpecError({ ...PARTS.lightFrictionClutch, signal: undefined })).toBe('clutch configuration');
  });
});
