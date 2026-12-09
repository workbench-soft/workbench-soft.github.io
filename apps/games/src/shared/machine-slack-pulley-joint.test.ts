import { describe, expect, it } from 'vitest';
import { Circle, PulleyJoint, Vec2, World, type Body } from 'planck';
import { SlackPulleyJoint } from './machine-slack-pulley-joint.ts';

const DT = 1 / 60;

function rig(slack: number | undefined, ratio = 1, heavy = 4) {
  const world = new World({ gravity: Vec2(0, 14) });
  const load = (x: number, density: number) => {
    const body = world.createDynamicBody({ position: Vec2(x, 7) });
    body.createFixture(new Circle(0.5), { density });
    return body;
  };
  const a = load(-1.2, heavy);
  const b = load(1.2, 1);
  const groundA = Vec2(-1.2, 2.5);
  const groundB = Vec2(1.2, 2.5);
  const joint =
    slack === undefined
      ? new PulleyJoint({}, a, b, groundA, groundB, a.getWorldCenter(), b.getWorldCenter(), ratio)
      : new SlackPulleyJoint(a, b, groundA, groundB, ratio, slack);
  world.createJoint(joint);
  // The rigid rig is only used for its bodies.
  return { world, a, b, joint: joint as SlackPulleyJoint };
}

const run = (world: World, ticks: number, each?: () => void) => {
  for (let i = 0; i < ticks; i++) {
    world.step(DT, 8, 3);
    each?.();
  }
};
const drop = (body: Body, start: number) => body.getPosition().y - start;

describe('SlackPulleyJoint', () => {
  it('lets both loads fall freely until the combined strand takes up the slack', () => {
    const { world, a, b, joint } = rig(1.2);
    run(world, 10);
    expect(drop(a, 7)).toBeCloseTo(drop(b, 7), 5);
    expect(joint.slack()).toBeGreaterThan(0);
    expect(joint.tension(60)).toBe(0);
  });

  it('becomes taut, then the heavier load lifts the lighter one at the block ratio', () => {
    for (const ratio of [1, 2]) {
      const { world, a, b, joint } = rig(0.6, ratio);
      run(world, 240);
      expect(joint.slack()).toBeLessThan(0.01);
      expect(joint.tension(60)).toBeGreaterThan(0);
      const total = joint.getCurrentLengthA() + ratio * joint.getCurrentLengthB();
      expect(total).toBeLessThan(joint.total + 0.01);
      expect(b.getPosition().y).toBeLessThan(a.getPosition().y);
    }
  });

  it('never pushes: raising one load leaves the other on its free-fall path', () => {
    const slack = rig(0.5);
    const rigid = rig(undefined);
    for (const r of [slack, rigid]) r.a.setLinearVelocity(Vec2(0, -6));
    run(slack.world, 6);
    run(rigid.world, 6);
    const freeFall = 14 * DT * DT * 21; // six semi-implicit Euler steps
    expect(drop(slack.b, 7)).toBeCloseTo(freeFall, 2);
    expect(drop(rigid.b, 7)).toBeGreaterThan(freeFall + 0.05);
  });

  it('keeps the accumulated tension non-negative and the rope total bounded', () => {
    const { world, joint } = rig(0.3, 2, 0.5); // balanced loads keep bouncing
    let worst = 0;
    run(world, 600, () => {
      expect(joint.tension(60)).toBeGreaterThanOrEqual(0);
      const stretch = joint.getCurrentLengthA() + 2 * joint.getCurrentLengthB() - joint.total;
      worst = Math.max(worst, stretch);
    });
    expect(worst).toBeLessThan(0.05);
  });

  it('rejects invalid slack and ratio values', () => {
    const { a, b } = rig(0.2);
    expect(() => new SlackPulleyJoint(a, b, Vec2(0, 0), Vec2(1, 0), 1, -1)).toThrow('Invalid pulley slack or ratio.');
    expect(() => new SlackPulleyJoint(a, b, Vec2(0, 0), Vec2(1, 0), 0, 1)).toThrow('Invalid pulley slack or ratio.');
    expect(() => new SlackPulleyJoint(a, b, Vec2(0, 0), Vec2(1, 0), 1, Number.NaN)).toThrow(
      'Invalid pulley slack or ratio.',
    );
  });
});
