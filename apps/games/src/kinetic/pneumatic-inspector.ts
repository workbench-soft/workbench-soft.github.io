import { PARTS, type Blueprint, type Part } from '../shared/machine.ts';
import { pneumaticNetwork } from '../shared/machine-pneumatic-network.ts';

export function pneumaticDescription(part: Part): string | undefined {
  const profile = PARTS[part.kind].pneumatic;
  if (!profile) return;
  if (profile.role === 'source') return `Air supply · ${profile.pressure} kPa · 4 AIR OUT hoses maximum`;
  if (profile.role === 'valve') return 'Air valve · high opens · low vents · AIR IN / AIR OUT';
  return `Pneumatic piston · ${profile.area * 10000} cm² · ${part.slideTravel ?? PARTS[part.kind].slide!.travel} px travel · ${profile.speed} px/s · ${profile.returnForce} N spring-return limit`;
}

export function pneumaticStatus(part: Part, design: Blueprint, signals: ReadonlySet<string>): string | undefined {
  const profile = PARTS[part.kind].pneumatic;
  if (!profile) return;
  const pressure = pneumaticNetwork(design.parts, design.links)(signals).get(part.id) ?? 0;
  if (profile.role === 'source') return `Air supply: ${pressure} kPa`;
  const inlet = design.links.some((link) => link.type === 'hose' && link.to === part.id);
  if (!inlet) return 'Air: disconnected · connect an AIR IN hose';
  if (profile.role === 'valve' && !signals.has(part.id)) {
    const wired = design.links.some((link) => link.type === 'wire' && link.to === part.id);
    return 'Valve closed · output vented · 0 kPa · ' + (wired ? 'input low' : 'connect a signal wire');
  }
  if (!pressure) return 'Air: 0 kPa · no supply · check upstream compressor and valves';
  return profile.role === 'valve'
    ? `Valve open · ${pressure} kPa`
    : `Air: ${pressure} kPa · ${pressure * 1000 * profile.area} N maximum force`;
}
