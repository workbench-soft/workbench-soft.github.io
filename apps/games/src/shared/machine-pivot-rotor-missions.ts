import { PARTS } from './machine-catalog.ts';
import { PIVOT_VARIANTS } from './machine-pivot-variants.ts';
import { mission, part, source } from './machine-puzzle-builder.ts';

function pivotLesson(kind: keyof typeof PIVOT_VARIANTS) {
  const { name, detail, pivotOffset = 0 } = PARTS[kind];
  const workshop = mission(
    name + ' workshop',
    detail! + ' Intercept the falling ball near the axle.',
    'Align the pivot under the ball before running the workshop.',
    [source(480, 110)],
    [{ id: 'challenge-ball', kind: 'deliver', x: 480, y: 268, viaIds: ['role-axle'] }],
    { [kind]: 1 },
    [part('solution-axle', kind, 480 - pivotOffset, 300)],
  );
  workshop.level.evidenceRoles = [{ id: 'role-axle', kind }];
  return workshop;
}

function rotorLesson(kind: 'flywheel' | 'ratchetPulley', speed: number) {
  const { name, detail } = PARTS[kind];
  const workshop = mission(
    name + ' workshop',
    detail + ' Drive the receiver counterclockwise with a belt.',
    'Connect a motor pulley to the receiver.',
    [part('challenge-rotor', kind, 650, 300)],
    [{ id: 'challenge-rotor', kind: 'spin', x: 650, y: 300, spin: speed }],
    { pulleyDrive: 1 },
    [part('solution-drive', 'pulleyDrive', 350, 300)],
  );
  workshop.level.transmissions = 1;
  workshop.solutionWires = [['solution-drive', 'challenge-rotor']];
  return workshop;
}

export const PIVOT_ROTOR_MISSIONS = [
  ...Object.keys(PIVOT_VARIANTS).map((kind) => pivotLesson(kind as keyof typeof PIVOT_VARIANTS)),
  rotorLesson('flywheel', -1.7),
  rotorLesson('ratchetPulley', -2.6),
];
