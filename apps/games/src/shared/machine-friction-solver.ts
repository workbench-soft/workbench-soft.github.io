import type { Body } from 'planck';

export type AngularSolverVelocity = { w: number };

// Planck 1.5.1 exposes Joint velocity hooks but keeps their working buffer
// internal. Isolate that pinned interface: public angular setters update a
// different buffer during solve. A dependency change must fail explicitly.
export function angularSolverVelocity(body: Body): AngularSolverVelocity {
  const candidate = (body as Body & { c_velocity?: AngularSolverVelocity }).c_velocity;
  if (!candidate || !Number.isFinite(candidate.w)) {
    throw new Error('Planck 1.5.1 angular solver buffer is unavailable.');
  }
  return candidate;
}

export function inverseAngularInertia(body: Body): number {
  if (!body.isDynamic() || body.isFixedRotation()) return 0;
  const center = body.getLocalCenter();
  const inertia = body.getInertia() - body.getMass() * (center.x ** 2 + center.y ** 2);
  return Number.isFinite(inertia) && inertia > 0 ? 1 / inertia : 0;
}
