import { PulleyJoint, Rot, Vec2, type Body, type TimeStep } from 'planck';

type Velocity = { v: Vec2; w: number };
type Position = { c: Vec2; a: number };
type Internals = {
  m_constant: number;
  m_impulse: number;
  m_mass: number;
  m_ratio: number;
  m_uA: Vec2;
  m_uB: Vec2;
  m_rA: Vec2;
  m_rB: Vec2;
  m_invMassA: number;
  m_invMassB: number;
  m_invIA: number;
  m_invIB: number;
  m_localAnchorA: Vec2;
  m_localAnchorB: Vec2;
};

// Planck 1.5.1 keeps the solver buffers internal. Isolate that pinned
// interface here; a dependency change must fail loudly, not drift silently.
function buffer<T>(body: Body, key: 'c_velocity' | 'c_position'): T {
  const value = (body as Body & Record<string, T | undefined>)[key];
  if (!value) throw new Error(`Planck 1.5.1 ${key} solver buffer is unavailable.`);
  return value;
}

const internals = (joint: SlackPulleyJoint) => joint as unknown as Internals;

function solverLength(body: Body, local: Vec2, ground: Vec2) {
  const p = buffer<Position>(body, 'c_position');
  const r = Rot.mulVec2(Rot.neo(p.a), Vec2.sub(local, body.getLocalCenter()));
  return Vec2.distance(Vec2.add(p.c, r), ground);
}

// A pull-only pulley: lengthA + ratio * lengthB may fall below the rope total
// (slack) but never exceed it. The accumulated impulse stays non-negative, so
// the rope tightens and lifts but never pushes either load.
export class SlackPulleyJoint extends PulleyJoint {
  readonly total: number;
  private gap = 0;

  constructor(a: Body, b: Body, groundA: Vec2, groundB: Vec2, ratio: number, slack: number) {
    super({ collideConnected: true }, a, b, groundA, groundB, a.getWorldCenter(), b.getWorldCenter(), ratio);
    if (!Number.isFinite(slack) || slack < 0 || !Number.isFinite(ratio) || ratio <= 0) {
      throw new Error('Invalid pulley slack or ratio.');
    }
    this.total = this.getLengthA() + ratio * this.getLengthB() + slack;
    const j = internals(this);
    if (!Number.isFinite(j.m_constant) || !j.m_localAnchorA) throw new Error('Planck 1.5.1 pulley state changed.');
    j.m_constant = this.total;
  }

  /** Rope length not yet taken up by the two strands, in metres. */
  slack() {
    return Math.max(0, this.total - this.getCurrentLengthA() - this.getRatio() * this.getCurrentLengthB());
  }

  /** Non-negative strand tension in newtons from the last completed step. */
  tension(inverseDt: number) {
    return internals(this).m_impulse * inverseDt;
  }

  initVelocityConstraints(step: TimeStep) {
    this.gap = this.total - this.getCurrentLengthA() - this.getRatio() * this.getCurrentLengthB();
    super.initVelocityConstraints(step);
  }

  solveVelocityConstraints(step: TimeStep) {
    const j = internals(this);
    const a = buffer<Velocity>(this.getBodyA(), 'c_velocity');
    const b = buffer<Velocity>(this.getBodyB(), 'c_velocity');
    const vpA = Vec2.add(a.v, Vec2.crossNumVec2(a.w, j.m_rA));
    const vpB = Vec2.add(b.v, Vec2.crossNumVec2(b.w, j.m_rB));
    let cdot = -Vec2.dot(j.m_uA, vpA) - j.m_ratio * Vec2.dot(j.m_uB, vpB);
    if (this.gap > 0) cdot += this.gap * step.inv_dt;
    const before = j.m_impulse;
    j.m_impulse = Math.max(0, before - j.m_mass * cdot);
    const impulse = j.m_impulse - before;
    const pA = Vec2.mulNumVec2(-impulse, j.m_uA);
    const pB = Vec2.mulNumVec2(-j.m_ratio * impulse, j.m_uB);
    a.v.addMul(j.m_invMassA, pA);
    a.w += j.m_invIA * Vec2.crossVec2Vec2(j.m_rA, pA);
    b.v.addMul(j.m_invMassB, pB);
    b.w += j.m_invIB * Vec2.crossVec2Vec2(j.m_rB, pB);
  }

  solvePositionConstraints(step: TimeStep) {
    const j = internals(this);
    const lengthA = solverLength(this.getBodyA(), j.m_localAnchorA, this.getGroundAnchorA());
    const lengthB = solverLength(this.getBodyB(), j.m_localAnchorB, this.getGroundAnchorB());
    // Correct only an over-stretched rope; a slack rope applies no force.
    if (this.total - lengthA - j.m_ratio * lengthB >= 0) return true;
    return super.solvePositionConstraints(step);
  }
}
