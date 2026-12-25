import { SPECIALTIES } from '../../shared/machine-mode-types.ts';
import { uncovered } from '../../shared/machine-mode-roles.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { isHost, playerName, rolesText } from '../../kinetic/mode-view-model.ts';
import { action, type HudProps } from './ModeAction.tsx';

// N06: your roles, free roles to take, and every open request. The host can grant them.
export function RolesHud({ view, text, connected, onCommand }: HudProps & { connected: ReadonlySet<string> }) {
  const { roles } = view.state;
  const you = view.you;
  if (!roles || !you) return null;
  const mine = roles.assignments[you] ?? [];
  const free = uncovered(roles, connected);
  const asked = roles.requests.filter((r) => r.participantId === you).map((r) => r.specialty);
  return (
    <section aria-label={text.roles}>
      <p>{fill(text.yourRoles, { roles: rolesText(mine, text) })}</p>
      <div class="mode-actions">
        {free.map((specialty) =>
          action(fill(text.claim, { role: text[specialty] }), () => onCommand({ t: 'role-claim', specialty })),
        )}
        {SPECIALTIES.filter((role) => ![...mine, ...free, ...asked].includes(role)).map((specialty) =>
          action(fill(text.request, { role: text[specialty] }), () => onCommand({ t: 'role-request', specialty })),
        )}
      </div>
      {roles.requests.map(({ participantId, specialty }) => {
        const name = playerName(view.state, participantId, text);
        const specialties = [...(roles.assignments[participantId] ?? []), specialty];
        return (
          <div key={participantId + specialty} class="mode-actions">
            <span>{fill(text.asks, { name, role: text[specialty] })}</span>
            {isHost(view) &&
              action(fill(text.give, { role: text[specialty], name }), () =>
                onCommand({ t: 'role-set', participantId, specialties }),
              )}
          </div>
        );
      })}
    </section>
  );
}
