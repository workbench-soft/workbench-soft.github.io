import { SPECIALTIES, type RoleState, type Specialty } from './machine-mode-types.ts';

export const isSpecialty = (value: unknown): value is Specialty => SPECIALTIES.includes(value as Specialty);

export function validSpecialties(value: unknown): value is Specialty[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= SPECIALTIES.length &&
    value.every(isSpecialty) &&
    new Set(value).size === value.length
  );
}

// Solo players hold every specialty; two players split them; larger teams
// rotate so each specialty has a holder and nobody waits for a missing role.
export function autoAssign(players: readonly string[]): RoleState {
  const assignments: Record<string, Specialty[]> = {};
  if (players.length === 1) assignments[players[0]] = [...SPECIALTIES];
  else if (players.length === 2) {
    assignments[players[0]] = ['mechanic', 'operator'];
    assignments[players[1]] = ['electrician'];
  } else players.forEach((id, index) => (assignments[id] = [SPECIALTIES[index % SPECIALTIES.length]]));
  return { assignments, requests: [] };
}

export function holds(roles: RoleState | undefined, participantId: string | undefined, specialty: Specialty) {
  return !!participantId && !!roles?.assignments[participantId]?.includes(specialty);
}

export function uncovered(roles: RoleState, connected: ReadonlySet<string>): Specialty[] {
  return SPECIALTIES.filter((specialty) =>
    Object.entries(roles.assignments).every(([id, held]) => !connected.has(id) || !held.includes(specialty)),
  );
}

export function setRoles(roles: RoleState, participantId: string, specialties: Specialty[]): RoleState {
  return {
    assignments: { ...roles.assignments, [participantId]: [...specialties] },
    requests: roles.requests.filter((request) => request.participantId !== participantId),
  };
}

// A player may take a specialty without the host only when no connected
// player holds it, so a missing role never blocks the mission.
export function claimRole(
  roles: RoleState,
  participantId: string,
  specialty: Specialty,
  connected: ReadonlySet<string>,
): RoleState | undefined {
  if (!uncovered(roles, connected).includes(specialty)) return;
  const held = roles.assignments[participantId] ?? [];
  return setRoles(roles, participantId, [...held, specialty]);
}

export function requestRole(roles: RoleState, participantId: string, specialty: Specialty): RoleState | undefined {
  if (holds(roles, participantId, specialty)) return;
  if (roles.requests.some((r) => r.participantId === participantId && r.specialty === specialty)) return;
  if (roles.requests.length >= 24) return;
  return { ...roles, requests: [...roles.requests, { participantId, specialty }] };
}

export function dropPlayerRoles(roles: RoleState, participantId: string): RoleState {
  const assignments = { ...roles.assignments };
  delete assignments[participantId];
  return { assignments, requests: roles.requests.filter((r) => r.participantId !== participantId) };
}
