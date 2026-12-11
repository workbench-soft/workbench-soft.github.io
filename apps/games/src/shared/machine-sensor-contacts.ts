import type { Body as PhysicsBody, Contact, World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';

function touchingSensor(sensor: Body, target: Body, body: PhysicsBody) {
  const spec = PARTS[sensor.kind];
  if (spec.signal !== 'sensor' || spec.rockAngle !== undefined || spec.remoteSensor) return false;
  return spec.sensorMode === 'pressure'
    ? body.isDynamic()
    : spec.sensorMode === 'limit'
      ? !body.isStatic()
      : !PARTS[target.kind].fixed;
}

// Track fixture pairs; count each physical body only once for pressure plates.
export function trackSignalSensors(world: World, entries: Entry[], active: Set<string>, history: Set<string>) {
  const byBody = new Map(entries.map(({ model, body }) => [body, model]));
  const contacts = new Map<string, Map<Contact, PhysicsBody>>();
  function sensorFor(contact: Contact) {
    const bodyA = contact.getFixtureA().getBody();
    const bodyB = contact.getFixtureB().getBody();
    const a = byBody.get(bodyA);
    const b = byBody.get(bodyB);
    if (!a || !b) return;
    if (touchingSensor(a, b, bodyB)) return { sensor: a, target: bodyB };
    if (touchingSensor(b, a, bodyA)) return { sensor: b, target: bodyA };
  }
  function update(sensor: Body, touching: Map<Contact, PhysicsBody>) {
    const threshold = PARTS[sensor.kind].sensorMass;
    const mass =
      threshold === undefined ? 0 : [...new Set(touching.values())].reduce((sum, body) => sum + body.getMass(), 0);
    const on = touching.size > 0 && (threshold === undefined || mass >= threshold);
    if (on) {
      active.add(sensor.id);
      history.add(sensor.id);
    } else active.delete(sensor.id);
  }
  world.on('begin-contact', (contact) => {
    const match = sensorFor(contact);
    if (!match) return;
    const { sensor, target } = match;
    if (!PARTS[sensor.kind].sensorMode) {
      active.add(sensor.id);
      history.add(sensor.id);
      return;
    }
    const touching = contacts.get(sensor.id) ?? new Map<Contact, PhysicsBody>();
    touching.set(contact, target);
    contacts.set(sensor.id, touching);
    update(sensor, touching);
  });
  world.on('end-contact', (contact) => {
    const match = sensorFor(contact);
    if (!match) return;
    const { sensor } = match;
    const touching = contacts.get(sensor.id);
    if (!touching?.delete(contact)) return;
    if (!touching.size) contacts.delete(sensor.id);
    update(sensor, touching);
  });
}
