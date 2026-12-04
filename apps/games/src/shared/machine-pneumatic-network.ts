import { PARTS, type Link, type Part } from './machine.ts';

// Ideal regulated supply: pressure propagates immediately; a closed valve vents
// its output. No stored air or numerical gas integration is hidden in the model.
export function pneumaticNetwork(parts: readonly Part[], links: readonly Link[]) {
  const nodes = new Map(parts.filter((part) => PARTS[part.kind].pneumatic).map((part) => [part.id, part]));
  const incoming = new Map(links.filter((link) => link.type === 'hose').map((link) => [link.to, link.from]));
  return (powered: ReadonlySet<string>) => {
    const pressures = new Map<string, number>();
    const visiting = new Set<string>();
    function pressure(id: string): number {
      if (pressures.has(id)) return pressures.get(id)!;
      const part = nodes.get(id);
      if (!part || visiting.has(id)) return 0;
      visiting.add(id);
      const profile = PARTS[part.kind].pneumatic!;
      const supply = incoming.get(id);
      const value =
        profile.role === 'source'
          ? profile.pressure
          : profile.role === 'valve' && !powered.has(id)
            ? 0
            : supply
              ? pressure(supply)
              : 0;
      visiting.delete(id);
      pressures.set(id, value);
      return value;
    }
    for (const id of nodes.keys()) pressure(id);
    return pressures;
  };
}
