import type { Contact, World } from 'planck';
import { PARTS } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';

// Track fixture pairs rather than a single Boolean: overlapping payloads may leave independently.
export function trackSignalSensors(world: World, entries: Entry[], active: Set<string>, history: Set<string>) {
  const byBody = new Map(entries.map(({ model, body }) => [body, model]));
  const contacts = new Map<string, Set<Contact>>();
  function sensorFor(contact: Contact) {
    const a = byBody.get(contact.getFixtureA().getBody());
    const b = byBody.get(contact.getFixtureB().getBody());
    if (!a || !b) return;
    if (PARTS[a.kind].signal === 'sensor' && !PARTS[b.kind].fixed) return a;
    if (PARTS[b.kind].signal === 'sensor' && !PARTS[a.kind].fixed) return b;
  }
  world.on('begin-contact', (contact) => {
    const sensor = sensorFor(contact);
    if (!sensor) return;
    if (PARTS[sensor.kind].sensorMode === 'momentary') {
      const touching = contacts.get(sensor.id) ?? new Set<Contact>();
      touching.add(contact);
      contacts.set(sensor.id, touching);
    }
    active.add(sensor.id);
    history.add(sensor.id);
  });
  world.on('end-contact', (contact) => {
    const sensor = sensorFor(contact);
    if (!sensor || PARTS[sensor.kind].sensorMode !== 'momentary') return;
    const touching = contacts.get(sensor.id);
    if (!touching?.delete(contact) || touching.size) return;
    contacts.delete(sensor.id);
    active.delete(sensor.id);
  });
}
