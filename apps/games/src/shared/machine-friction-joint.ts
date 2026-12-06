import { Joint, Vec2, type Body, type TimeStep } from 'planck';
import { accumulatedFrictionImpulse } from './machine-friction-impulse.ts';
import { angularSolverVelocity, inverseAngularInertia, type AngularSolverVelocity } from './machine-friction-solver.ts';

// A torque-limited angular constraint in the native velocity iterations.
// No positional correction: overload may slip without storing an angle error.
export class FrictionBeltJoint extends Joint {
  readonly ratio: number;
  readonly torque: number;
  readonly partA: string;
  readonly partB: string;
  private impulse = 0;
  private inverseA = 0;
  private inverseB = 0;
  private velocityA: AngularSolverVelocity;
  private velocityB: AngularSolverVelocity;

  constructor(a: Body, b: Body, ratio: number, torque: number, partA: string, partB: string) {
    super({ bodyA: a, bodyB: b, collideConnected: false });
    if (!Number.isFinite(ratio) || !ratio || !Number.isFinite(torque) || torque <= 0) {
      throw new Error('Invalid friction belt ratio or shaft torque.');
    }
    this.ratio = ratio;
    this.torque = torque;
    this.partA = partA;
    this.partB = partB;
    this.velocityA = angularSolverVelocity(a);
    this.velocityB = angularSolverVelocity(b);
  }

  getType() {
    return 'friction-belt-joint';
  }
  getAnchorA() {
    return Vec2.clone(this.getBodyA().getWorldCenter());
  }
  getAnchorB() {
    return Vec2.clone(this.getBodyB().getWorldCenter());
  }
  getReactionForce() {
    return Vec2.zero();
  }
  getReactionTorque(inverseDt: number) {
    return this.ratio * this.impulse * inverseDt;
  }
  shaftTorqueA(inverseDt: number) {
    return this.impulse * inverseDt;
  }
  solvePositionConstraints() {
    return true;
  }
  _reset() {
    this.impulse = 0;
  }

  private apply(impulse: number) {
    this.velocityA.w += this.inverseA * impulse;
    this.velocityB.w += this.inverseB * this.ratio * impulse;
  }

  initVelocityConstraints(step: TimeStep) {
    this.velocityA = angularSolverVelocity(this.getBodyA());
    this.velocityB = angularSolverVelocity(this.getBodyB());
    this.inverseA = inverseAngularInertia(this.getBodyA());
    this.inverseB = inverseAngularInertia(this.getBodyB());
    const limit = step.dt * this.torque;
    this.impulse = step.warmStarting ? Math.max(-limit, Math.min(limit, this.impulse * step.dtRatio)) : 0;
    this.apply(this.impulse);
  }

  solveVelocityConstraints(step: TimeStep) {
    const relativeSpeed = this.velocityA.w + this.ratio * this.velocityB.w;
    const inverseInertia = this.inverseA + this.ratio * this.ratio * this.inverseB;
    const before = this.impulse;
    this.impulse = accumulatedFrictionImpulse(relativeSpeed, inverseInertia, step.dt * this.torque, before);
    this.apply(this.impulse - before);
  }
}
