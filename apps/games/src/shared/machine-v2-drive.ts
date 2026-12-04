import { PARTS } from './machine.ts';
import { V2Build, type Endpoint } from './machine-v2-build.ts';
import type { EventPattern } from './machine-goal-evidence.ts';

export function v2Drive(build: V2Build, input: Endpoint, variant: number, evidence?: EventPattern[]) {
  const belt = (variant & 1) === 1;
  const idler = !belt && (variant & 2) !== 0;
  const kind = belt ? 'pulley' : 'gear';
  const motor = build.add(kind, 'drive', 480 + build.jitter, 300);
  build.connect(input, motor);
  const large = (variant & 4) !== 0;
  const receiverKind = belt ? (large ? 'pulleyLarge' : 'pulleySmall') : large ? 'gearLarge' : 'gearSmall';
  const diameter = PARTS[receiverKind].w;
  const middle = idler ? build.add('gear-idler', 'idler', 536, 300) : motor;
  if (idler) build.connect(motor, middle, 'gear', undefined, 'gear-idler');
  const x = belt ? 710 : idler ? 536 + (48 + diameter) / 2 : 480 + (64 + diameter) / 2;
  const receiver = build.body(receiverKind, belt ? 'belt-transfer' : 'gear-mesh', 'receiver', x, 300);
  build.connect(middle, receiver, belt ? 'belt' : 'gear', undefined, belt ? 'belt-transfer' : 'gear-mesh');
  const spin = 3 * (64 / diameter) * (belt || !idler ? -1 : 1) * 0.8;
  build.goal(receiver, {
    kind: 'spin',
    spin,
    viaIds: receiver.route.slice(0, -1),
    evidence: { schemaVersion: 1, sequence: evidence ?? [build.event(input, motor)] },
  });
  return { motor, receiver };
}

export function v2Branch(build: V2Build, input: Endpoint, belt: boolean) {
  const motor = build.add(belt ? 'pulley' : 'gear', 'drive', 480 + build.jitter, 300);
  build.connect(input, motor);
  const small = build.body(belt ? 'pulleyCompact' : 'gearPinion', 'ratio-branch', 'fast', belt ? 260 : 432, 300);
  const large = build.body(belt ? 'pulleyGiant' : 'gearGiant', 'ratio-branch', 'slow', belt ? 720 : 576, 300);
  for (const [target, threshold] of [
    [small, -5.2],
    [large, -1.25],
  ] as const) {
    build.connect(motor, target, belt ? 'belt' : 'gear', undefined, 'ratio-branch');
    build.goal(target, {
      kind: 'spin',
      spin: threshold,
      viaIds: target.route.slice(0, -1),
      evidence: { schemaVersion: 1, sequence: [build.event(input, motor)] },
    });
  }
}
