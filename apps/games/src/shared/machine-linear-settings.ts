import type { Kind, Part } from './machine.ts';
import type { InstanceParameter } from './machine-instance-parameters.ts';
import type { PartSpec } from './machine-materials.ts';

type Slide = NonNullable<PartSpec['slide']>;
type Numeric = Extract<InstanceParameter, { kind: 'number' }>;

const travel = (defaultValue: number): Numeric => ({
  key: 'slideTravel',
  kind: 'number',
  label: 'Maximum travel (px)',
  unit: 'px',
  min: 10,
  max: 300,
  defaultValue,
});
const motor = (distance: number, speed: number, force: number): readonly InstanceParameter[] =>
  freeze([
    travel(distance),
    {
      key: 'slideSpeed',
      kind: 'number',
      label: 'Travel speed (px/s)',
      unit: 'px/s',
      min: 1,
      max: 200,
      defaultValue: speed,
    },
    {
      key: 'slideForce',
      kind: 'number',
      label: 'Maximum force (N)',
      unit: 'N',
      min: 1,
      max: 240,
      defaultValue: force,
    },
  ]);

function freeze(parameters: Numeric[]): readonly InstanceParameter[] {
  return Object.freeze(parameters.map((parameter) => Object.freeze(parameter)));
}

const registry: Partial<Record<Kind, readonly InstanceParameter[]>> = {
  slideCarriage: freeze([travel(100)]),
  linearPusher: motor(150, 100, 120),
  liftingCarriage: motor(120, 60, 240),
  rigidLift: motor(120, 60, 240),
  cyclingPusher: motor(105, 82, 140),
  cyclingLift: motor(96, 52, 200),
  camFollower: freeze([travel(56)]),
};

export function linearParameters(kind: Kind) {
  return registry[kind];
}

export function effectiveSlide(part: Part, spec: Slide): Slide {
  return {
    travel: part.slideTravel ?? spec.travel,
    ...(spec.speed === undefined ? {} : { speed: part.slideSpeed ?? spec.speed }),
    ...(spec.force === undefined ? {} : { force: part.slideForce ?? spec.force }),
  };
}
