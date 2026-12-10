import { crateDetail } from './gpu-crate-detail.ts';
import { toyGeometry } from './gpu-toy-detail.ts';
import { runnerGeometry } from './gpu-runner-detail.ts';
import { applianceGeometry } from './gpu-appliance-detail.ts';
import { propGeometry } from './gpu-prop-detail.ts';
import { lightGeometry } from './gpu-light-detail.ts';
import { airGeometry } from './gpu-air-detail.ts';
import { animalGeometry } from './gpu-animal-detail.ts';
import { pivotGeometry } from './gpu-pivot-detail.ts';
import { BoxGeometry, CylinderGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rackGeometry } from './gpu-rack-detail.ts';
import { winchGeometry } from './gpu-winch-detail.ts';
import { rotorGeometry } from './gpu-rotor-detail.ts';
import { magneticGeometry } from './gpu-magnetic-detail.ts';
import { balloonGeometry } from './gpu-balloon-detail.ts';
import { pneumaticGeometry } from './gpu-pneumatic-detail.ts';
import { isStatefulSignal } from '../shared/machine-stateful-kinds.ts';
import { PARTS, type Kind } from '../shared/machine.ts';
import { fireGeometry } from './gpu-fire-detail.ts';

export function detailGeometry(kind: Kind): BufferGeometry | undefined {
  const spec = PARTS[kind];
  if (kind === 'crate') return crateDetail(spec.w, spec.h);
  if (spec.toy) return toyGeometry(spec.toy);
  if (spec.runner) return runnerGeometry(spec.runner, spec.w);
  if (spec.prop) return propGeometry(spec.prop, spec);
  if (spec.fire || spec.breakable || spec.launcher || spec.strike || kind === 'detonator')
    return fireGeometry(kind, spec);
  if (spec.appliance) return applianceGeometry(spec.appliance, spec.w, spec.h);
  if (spec.light) return lightGeometry(spec.light, spec.w, spec.h);
  if (spec.air && spec.air.mode !== 'steam') return airGeometry(spec.air, spec.w, spec.h);
  if (spec.animal) return animalGeometry(spec.animal, spec.w, spec.h);
  if (spec.pneumatic) return pneumaticGeometry(spec.pneumatic);
  if (spec.buoyancy) return balloonGeometry(spec.w / 2);
  if (kind === 'hamster' || kind === 'switchedHamster') return undefined;
  if (spec.transmission) return rotorGeometry(spec);
  if (spec.signal === 'not') return new TorusGeometry(10, 3, 8, 16);
  if (spec.signal === 'and' || spec.signal === 'or') {
    return spec.signal === 'and'
      ? new BoxGeometry(22, 22, 5)
      : new CylinderGeometry(12, 12, 5, 20).rotateX(Math.PI / 2);
  }
  if (spec.signal === 'xor') return new TorusGeometry(12, 3, 8, 4).rotateZ(Math.PI / 4);
  if (spec.signal === 'nand') return new BoxGeometry(26, 14, 5).rotateZ(Math.PI / 4);
  if (spec.signal === 'nor') return new TorusGeometry(12, 4, 8, 16);
  if (spec.sensorMode === 'pressure') return new BoxGeometry(spec.w * 0.8, 8, 5);
  if (spec.sensorMode === 'limit') return new CylinderGeometry(6, 6, 5, 16).rotateX(Math.PI / 2);
  if (spec.signal === 'sensor') return new BoxGeometry(spec.w * 0.8, 3, 3);
  if (spec.signal === 'timer') return new TorusGeometry(12, 2, 8, 24);
  if (spec.signal === 'manual') return new BoxGeometry(22, 7, 5).rotateZ(Math.PI / 6);
  if (spec.signal === 'button') return new CylinderGeometry(12, 14, 8, 24).rotateX(Math.PI / 2);
  if (spec.signal === 'setReset' || spec.signal === 'register' || isStatefulSignal(spec.signal))
    return new BoxGeometry(25, 12, 5);
  if (spec.belt !== undefined) {
    const bars = Array.from({ length: 9 }, (_, i) =>
      new BoxGeometry(5, spec.h * 0.68, 4).translate(((i - 4) * spec.w) / 10, 0, 0),
    );
    const detail = mergeGeometries(bars);
    for (const bar of bars) bar.dispose();
    return detail;
  }
  if (spec.compliant) return new BoxGeometry(spec.w * 0.75, 3, 3);
  if (spec.spring) return new TorusGeometry(9, 3, 8, 20);
  if (spec.winch) return winchGeometry(!!spec.winch.payout);
  if (kind === 'liftingBlock' || spec.hoistRatio) {
    const wheels = [-48, 48].map((x) => new CylinderGeometry(7, 7, 5, 16).rotateX(Math.PI / 2).translate(x, 0, 0));
    const detail = mergeGeometries(wheels);
    for (const wheel of wheels) wheel.dispose();
    return detail;
  }
  if (spec.oneWay) return new BoxGeometry(spec.w - 8, 2, 3).translate(0, spec.h / 2 - 2, 0);
  if (spec.weldMount) return new BoxGeometry(18, 12, 7);
  if (spec.rack) return rackGeometry(spec.w, spec.h);
  if (spec.slide) return new BoxGeometry(spec.w * 0.75, 4, 3);
  if (spec.pivot || spec.massOffsetX !== undefined) return pivotGeometry(spec);
  if (spec.field === 'fan') {
    const ring = new TorusGeometry(17, 2.5, 8, 24);
    const blades = Array.from({ length: 3 }, (_, i) =>
      new BoxGeometry(5, 13, 4).translate(0, 8, 0).rotateZ((i * Math.PI * 2) / 3),
    );
    const hub = new CylinderGeometry(4, 4, 5, 12).rotateX(Math.PI / 2);
    const pieces = [ring, hub, ...blades];
    const detail = mergeGeometries(pieces);
    for (const piece of pieces) piece.dispose();
    return detail;
  }
  if (spec.field === 'magnet') return magneticGeometry(kind);
  if (spec.motor !== undefined && spec.round) {
    // A hub with three spokes makes the wheel's real rotation readable at a glance.
    const spokes = [0, 1, 2].map((i) =>
      new BoxGeometry(5, spec.w * 0.3, 3).translate(0, spec.w * 0.15, 0).rotateZ((i * Math.PI * 2) / 3),
    );
    const pieces = [new CylinderGeometry(7, 7, 4, 16).rotateX(Math.PI / 2), ...spokes];
    const detail = mergeGeometries(pieces);
    for (const piece of pieces) piece.dispose();
    return detail;
  }
  return spec.motor !== undefined ? new BoxGeometry(spec.w * 0.65, 6, 3) : undefined;
}
