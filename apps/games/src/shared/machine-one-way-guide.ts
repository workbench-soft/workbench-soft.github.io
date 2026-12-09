import type { World } from 'planck';
import { PARTS } from './machine-catalog.ts';
import type { Entry } from './machine-physics-bodies.ts';

export function configureOneWayGuides(world: World, entries: readonly Entry[]) {
  const guides = new Map(
    entries
      .filter(({ model }) => PARTS[model.kind].oneWay)
      .map(({ body }) => [body, body.getWorldVector({ x: 0, y: -1 })]),
  );
  if (!guides.size) return;
  world.on('pre-solve', (contact) => {
    const a = contact.getFixtureA().getBody();
    const b = contact.getFixtureB().getBody();
    const upA = guides.get(a);
    const up = upA ?? guides.get(b);
    if (!up) return;
    const normal = contact.getWorldManifold(null)?.normal;
    if (!normal) return;
    const direction = upA ? 1 : -1;
    const cargo = upA ? b : a;
    const speed = cargo.getLinearVelocity();
    // Only the marked face bears loads. Upward motion remains clear when
    // the cargo has crossed the centre plane but still overlaps the guide.
    const facing = direction * (normal.x * up.x + normal.y * up.y);
    const leaving = speed.x * up.x + speed.y * up.y;
    if (facing < 0.5 || leaving > 0.05) contact.setEnabled(false);
  });
}
