import type { Kind, Part } from './machine.ts';
import type { InstanceParameter } from './machine-instance-parameters.ts';
import type { PartSpec } from './machine-materials.ts';

type Winch = NonNullable<PartSpec['winch']>;
type Numeric = Extract<InstanceParameter, { kind: 'number' }>;

function winch(speed: number, force: number, minimum: number): readonly InstanceParameter[] {
  const parameters: Numeric[] = [
    {
      key: 'winchSpeed',
      kind: 'number',
      label: 'Cable speed (px/s)',
      unit: 'px/s',
      min: 1,
      max: 200,
      defaultValue: speed,
    },
    {
      key: 'winchForce',
      kind: 'number',
      label: 'Maximum pulling force (N)',
      unit: 'N',
      min: 1,
      max: 240,
      defaultValue: force,
    },
    {
      key: 'winchMinimum',
      kind: 'number',
      label: 'Minimum cable target (px)',
      unit: 'px',
      min: 40,
      max: 480,
      defaultValue: minimum,
    },
  ];
  return Object.freeze(parameters.map((parameter) => Object.freeze(parameter)));
}

const registry: Partial<Record<Kind, readonly InstanceParameter[]>> = {
  reversibleWinch: winch(60, 160, 70),
  lightWinch: winch(100, 45, 60),
  heavyWinch: winch(50, 160, 70),
};

export function winchParameters(kind: Kind) {
  return registry[kind];
}

export function effectiveWinch(part: Part, spec: Winch): Winch {
  return {
    ...spec,
    speed: part.winchSpeed ?? spec.speed,
    force: part.winchForce ?? spec.force,
    minimum: part.winchMinimum ?? spec.minimum,
  };
}

export function winchMaximum(initialLength: number, spec: Winch): number {
  return Math.min(480, initialLength + (spec.payout ?? 0));
}
