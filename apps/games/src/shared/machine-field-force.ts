import { PARTS, type Kind } from './machine.ts';

type Profile = {
  kind: 'magnet' | 'fan';
  range: number;
  strength: number;
  cone: number;
  materials?: readonly Kind[];
  polarity?: 'repel';
  legacy?: boolean;
};

const steel: Profile = { kind: 'magnet', range: 4, strength: 100, cone: -1, materials: ['steel'] };
const iron: Profile = { kind: 'magnet', range: 7, strength: 150, cone: -1, materials: ['weight'] };
const narrow: Profile = { kind: 'fan', range: 7, strength: 90, cone: Math.cos(Math.PI / 6) };
const wide: Profile = { kind: 'fan', range: 4, strength: 65, cone: 0.5 };
const profiles: Partial<Record<Kind, Profile>> = {
  steelMagnet: steel,
  switchedSteelMagnet: steel,
  ironMagnet: iron,
  narrowFan: narrow,
  switchedNarrowFan: narrow,
  wideFan: wide,
  precisionJet: { kind: 'fan', range: 8, strength: 95, cone: Math.cos(Math.PI / 9) },
  gentleFan: { kind: 'fan', range: 3, strength: 28, cone: 0.4 },
  mixedMetalRepeller: {
    kind: 'magnet',
    range: 4.75,
    strength: 110,
    cone: -1,
    materials: ['steel', 'weight'],
    polarity: 'repel',
  },
  steelRepeller: { ...steel, polarity: 'repel' },
  switchedSteelRepeller: { ...steel, polarity: 'repel' },
  ironRepeller: { ...iron, polarity: 'repel' },
  switchedIronRepeller: { ...iron, polarity: 'repel' },
};
const legacyMagnet: Profile = {
  kind: 'magnet',
  range: 5.5,
  strength: 48,
  cone: -1,
  materials: ['steel', 'weight'],
  legacy: true,
};
const legacyFan: Profile = { kind: 'fan', range: 5.5, strength: 35, cone: 0.65, legacy: true };

export function fieldProfile(kind: Kind): Profile | undefined {
  return (
    profiles[kind] ??
    (PARTS[kind].field === 'magnet' ? legacyMagnet : PARTS[kind].field === 'fan' ? legacyFan : undefined)
  );
}

export function fieldForce(
  profile: Profile,
  target: Kind,
  dx: number,
  dy: number,
  ux: number,
  uy: number,
  body: { mass: number; speed: number },
): { x: number; y: number } | undefined {
  if (profile.materials && !profile.materials.includes(target)) return;
  const distance = Math.hypot(dx, dy);
  if (distance < 0.2 || distance >= profile.range) return;
  const radial = 1 - distance / profile.range;
  const cosine = (dx * ux + dy * uy) / distance;
  if (profile.kind === 'fan' && cosine < profile.cone) return;
  const angular = profile.kind === 'fan' && !profile.legacy ? (cosine - profile.cone) / (1 - profile.cone) : 1;
  const airflow = profile.kind === 'fan' && !profile.legacy ? Math.max(0, Math.min(1, 1 - body.speed / 12)) : 1;
  const magnitude = profile.strength * radial * angular * airflow * (profile.legacy ? body.mass : 1);
  if (magnitude <= 0) return;
  const radialForce = profile.polarity === 'repel' ? magnitude : -magnitude;
  return profile.kind === 'magnet'
    ? { x: (radialForce * dx) / distance, y: (radialForce * dy) / distance }
    : { x: magnitude * ux, y: magnitude * uy };
}
