import { SPECIALTIES } from '../../shared/machine-mode-types.ts';
import { uncovered } from '../../shared/machine-mode-roles.ts';
import { ModeResults } from './ModeResults.tsx';
import { ModeCompetition } from './ModeCompetition.tsx';
import { ModeCountdown } from './ModeCountdown.tsx';
import { action, type ModePlayProps as Props } from './mode-action.tsx';
import { fill } from '../../kinetic/i18n/define.ts';
import { isHost, playerName, rolesText, turnLines } from '../../kinetic/mode-view-model.ts';

// N06: your roles, free roles to take, requests the host can grant.
function RolesHud({ view, text, connected, onCommand }: Props) {
  const roles = view.state.roles;
  if (!roles || !view.you) return null;
  const mine = roles.assignments[view.you] ?? [];
  const free = uncovered(roles, connected);
  return (
    <section aria-label={text.roles}>
      <p>{fill(text.yourRoles, { roles: rolesText(mine, text) })}</p>
      <div class="mode-actions">
        {free.map((specialty) =>
          action(fill(text.claim, { role: text[specialty] }), () => onCommand({ t: 'role-claim', specialty })),
        )}
        {SPECIALTIES.filter((role) => !mine.includes(role) && !free.includes(role)).map((specialty) =>
          action(fill(text.request, { role: text[specialty] }), () => onCommand({ t: 'role-request', specialty })),
        )}
      </div>
      {isHost(view) &&
        roles.requests.map((req) => {
          const name = playerName(view.state, req.participantId, text);
          const held = roles.assignments[req.participantId] ?? [];
          const give = () =>
            onCommand({ t: 'role-set', participantId: req.participantId, specialties: [...held, req.specialty] });
          return (
            <p key={req.participantId + req.specialty}>
              {fill(text.asks, { name, role: text[req.specialty] })}{' '}
              {action(fill(text.give, { role: text[req.specialty], name }), give)}
            </p>
          );
        })}
    </section>
  );
}

// N07: whose turn, who is next, the time left and pass. mode-announce.ts tells a screen reader about a turn.
function TurnsHud({ view, text, onCommand }: Props) {
  const turn = view.state.turn;
  if (!turn) return null;
  return (
    <section aria-label={text.turns}>
      {turnLines(view, text).map((line) => (
        <p key={line}>{line}</p>
      ))}
      <ModeCountdown view={view} text={text} />
      {turn.active === view.you && action(text.pass, () => onCommand({ t: 'turn-pass', turnId: turn.turnId }))}
    </section>
  );
}

export function ModePlay(props: Props) {
  const { view, text, onCommand } = props;
  if (view.state.phase === 'finished') return <ModeResults view={view} text={text} onCommand={onCommand} />;
  return (
    <>
      <RolesHud {...props} />
      <TurnsHud {...props} />
      <ModeCompetition {...props} />
      {isHost(view) && <div class="mode-actions">{action(text.end, () => onCommand({ t: 'mode-end' }))}</div>}
    </>
  );
}
