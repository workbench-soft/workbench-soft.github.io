import { RopeJoint, type World } from 'planck';
import type { Entry } from './machine-physics-bodies.ts';
import type { Realm } from './machine-realm.ts';

type Creatures = Pick<Realm<Entry>, 'sees' | 'onMeet' | 'stand' | 'face' | 'drive' | 'tugs' | 'open'>;

/** What the G06 animals ask of Planck. */
export const planarCreatures = (world: World): Creatures => ({
  // An open curtain is a sensor, so it hides nothing.
  sees: (from, to) => {
    const a = from.body.getPosition();
    const b = to.body.getPosition();
    if (a.x === b.x && a.y === b.y) return true;
    let blocked = false;
    world.rayCast(a, b, (fixture) => {
      const body = fixture.getBody();
      if (body === from.body || body === to.body || !body.isStatic() || fixture.isSensor()) return -1;
      blocked = true;
      return 0;
    });
    return !blocked;
  },
  onMeet: (some, others, meet) => {
    world.on('begin-contact', (contact) => {
      const pair = new Set([contact.getFixtureA().getBody(), contact.getFixtureB().getBody()]);
      const a = some.find(({ body }) => pair.has(body));
      const b = others.find(({ body }) => pair.has(body));
      if (a && b) meet(a, b);
    });
    return () => {};
  },
  stand: ({ body }) => body.setFixedRotation(true),
  face: () => {},
  drive: ({ axle, body }, on) => {
    if (!axle || axle.isMotorEnabled() === on) return;
    axle.enableMotor(on);
    body.setAwake(true);
  },
  tugs: ({ body }) => {
    const found: ReturnType<Creatures['tugs']> = [];
    for (let edge = body.getJointList(); edge; edge = edge.next) {
      const rope = edge.joint;
      if (!(rope instanceof RopeJoint) || !edge.other) continue;
      const a = rope.getAnchorA();
      const b = rope.getAnchorB();
      const v = edge.other.getLinearVelocity();
      const taut = Math.hypot(a.x - b.x, a.y - b.y) >= rope.getMaxLength() - 0.02;
      found.push({ rope, speed: Math.hypot(v.x, v.y), taut });
    }
    return found;
  },
  open: ({ body }) => {
    for (let fixture = body.getFixtureList(); fixture; fixture = fixture.getNext()) fixture.setSensor(true);
  },
});
