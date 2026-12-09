import { PARTS, type Kind } from './machine.ts';
import { deliver, mission, part, source } from './machine-puzzle-builder.ts';

function floor() {
  return part('challenge-track', 'longBeam', 480, 335);
}

function cartLesson(kind: Kind, reverse = false, mouse = false) {
  const direction = reverse ? -1 : 1;
  const payload = part('challenge-cargo', 'marble', 480, 307);
  const parts = [floor(), payload];
  if (mouse) parts.push(part('challenge-bait', 'toyCheese', 555, 306));
  return mission(
    PARTS[kind].name + ' workshop',
    'Use the moving toy to push the marble along the track.',
    'Place the toy behind the marble so its driving direction points toward the target.',
    parts,
    [deliver('challenge-cargo', 480 + direction * 44, 312, kind)],
    { [kind]: 1 },
    [part('solution-toy', kind, 480 - direction * 62, 300)],
  );
}

function jumperLesson(kind: 'springJumper' | 'cargoJumper') {
  return mission(
    PARTS[kind].name + ' workshop',
    'Use the spring toy to push the brass ball upward from the support.',
    'Place the jumper below the ball and above the support.',
    [floor(), source(480, 254)],
    [deliver('challenge-ball', 480, kind === 'springJumper' ? 270 : 226, kind, 'up')],
    { [kind]: 1 },
    [part('solution-jumper', kind, 480, 303)],
  );
}

export const TOY_MISSIONS = [
  cartLesson('toyRoadster'),
  cartLesson('toyHauler'),
  cartLesson('toyReverseCart', true),
  cartLesson('sprintWindup'),
  cartLesson('touringWindup'),
  cartLesson('cargoWindup'),
  cartLesson('baitMouse', false, true),
  cartLesson('scoutMouse', false, true),
  jumperLesson('springJumper'),
  jumperLesson('cargoJumper'),
  mission(
    'Toy cheese workshop',
    'Prompt the mouse to push the marble by placing bait ahead of it.',
    'Place the cheese beyond the marble and inside the mouse’s reach.',
    [floor(), part('challenge-mouse', 'baitMouse', 418, 300), part('challenge-cargo', 'marble', 480, 307)],
    [deliver('challenge-cargo', 524, 312, 'baitMouse')],
    { toyCheese: 1 },
    [part('solution-bait', 'toyCheese', 555, 306)],
  ),
];
