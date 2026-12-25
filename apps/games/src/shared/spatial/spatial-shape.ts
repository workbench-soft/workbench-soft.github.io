import type { ColliderDesc } from '@dimforge/rapier3d-deterministic-compat';
import { collisionProxy, sensorFixture } from '../machine-body-contract.ts';
import type { PartSpec } from '../machine-materials.ts';
import { checkedMaterial } from '../machine-physical-parameters.ts';
import { PPM } from '../machine-physics-bodies.ts';
import type { Kind } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';
import { spatialDepth } from './spatial-catalog.ts';
import { strokeCollider } from './stroke-collider.ts';
import { layAlongDepth } from './spatial-lay.ts';
import { toyWheels } from './spatial-toy-wheels.ts';
import { IDENTITY } from './spatial-pose.ts';

// The planar world counts a contact once its normal impulse passes 0.01 N s per 1/60 s step.
export const CONTACT_FORCE = 0.6;

// Planar density is per square metre; this per-volume factor keeps each part as heavy as on the plane,
// so catalogue torques, springs and field strengths keep their tuning.
function areaPerVolume(spec: PartSpec) {
  const proxy = collisionProxy(spec);
  if (spec.sphere && proxy.shape === 'circle') return (3 * PPM) / (4 * proxy.radius);
  return PPM / spatialDepth(spec);
}

// Spheres stay balls, discs become cylinders, outlines become slabs as deep as the W08 model.
function outline(R: RapierApi, spec: PartSpec): ColliderDesc[] {
  if (spec.mesh) return [strokeCollider(R, spec.mesh, spec.friction ?? 0, spec.restitution ?? 0)];
  const proxy = collisionProxy(spec);
  const half = spatialDepth(spec) / (2 * PPM);
  if (proxy.shape === 'circle') {
    const radius = proxy.radius / PPM;
    return [
      spec.sphere ? R.ColliderDesc.ball(radius) : R.ColliderDesc.cylinder(half, radius).setRotation(layAlongDepth),
    ];
  }
  if (proxy.shape === 'box') return [R.ColliderDesc.cuboid(proxy.width / (2 * PPM), proxy.height / (2 * PPM), half)];
  return proxy.boxes.map(({ x, y, w, h, angle }) =>
    R.ColliderDesc.cuboid(w / (2 * PPM), h / (2 * PPM), half)
      .setTranslation(x / PPM, y / PPM, 0)
      .setRotation({ x: 0, y: 0, z: Math.sin(angle / 2), w: Math.cos(angle / 2) }),
  );
}

// Ballast shifts the centre of a box along its length, keeping mass and centroidal inertia.
function setMass(desc: ColliderDesc, spec: PartSpec, density: number) {
  if (spec.massOffsetX === undefined) return desc.setDensity(density * areaPerVolume(spec));
  const w = spec.w / PPM;
  const h = spec.h / PPM;
  const d = spatialDepth(spec) / PPM;
  const mass = density * w * h;
  return desc.setMassProperties(
    mass,
    { x: spec.massOffsetX / PPM, y: 0, z: 0 },
    { x: (mass * (h * h + d * d)) / 12, y: (mass * (w * w + d * d)) / 12, z: (mass * (w * w + h * h)) / 12 },
    IDENTITY,
  );
}

/** Colliders for one part, shaped by its own length and mirror, with its catalogue material. */
export function spatialColliders(R: RapierApi, kind: Kind, spec: PartSpec): ColliderDesc[] {
  const { density, friction, restitution } = checkedMaterial(kind, spec);
  const parts = outline(R, spec).map((desc) =>
    setMass(desc, spec, density)
      .setFriction(spec.belt === undefined ? friction : 0)
      .setFrictionCombineRule(spec.belt === undefined ? R.CoefficientCombineRule.Average : R.CoefficientCombineRule.Min)
      .setRestitution(restitution)
      // Planck lets the bouncier side decide; Rapier would average the two.
      .setRestitutionCombineRule(R.CoefficientCombineRule.Max)
      .setSensor(sensorFixture(spec))
      .setActiveHooks(
        spec.oneWay || spec.transmission === 'gear' ? R.ActiveHooks.FILTER_CONTACT_PAIRS : R.ActiveHooks.NONE,
      )
      .setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS)
      .setContactForceEventThreshold(CONTACT_FORCE),
  );
  return [...parts, ...toyWheels(R, spec)];
}
