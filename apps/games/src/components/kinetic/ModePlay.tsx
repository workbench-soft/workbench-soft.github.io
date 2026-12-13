import { SPECIALTIES } from '../../shared/machine-mode-types.ts';
import type { ModeCommand } from '../../shared/machine-mode-command.ts';
import { uncovered } from '../../shared/machine-mode-roles.ts';
import type { ModeText } from '../../kinetic/mode-copy.ts';
import type { ModeView } from '../../kinetic/mode-client.ts';
import { ModeResults } from './ModeResults.tsx';
import { fill } from '../../kinetic/i18n/define.ts';
import { isCompetitor, isHost, playerName, rolesText, turnLines } from '../../kinetic/mode-view-model.ts';

type Props = { view: ModeView; text: ModeText; connected: ReadonlySet<string>; onCommand: (cmd: ModeCommand) => void };

const action = (label: string, onClick: () => void) => (
  <button type="button" onClick={onClick}>
    {label}
  </button>
);

// N06: your roles, free roles to take, requests the host can grant.
function RolesHud({ view, text, connected, onCommand }: Props) {
  const roles = view.state.roles;
  if (!roles || !view.you) return null;
  const mine = roles.assignments[view.you] ?? [];
  const free = uncovered(roles, connected);
  return (
    <section aria-label={text.roles}>
      <p>{fill(text.yourRoles, { roles: rolesText(mine, text) })}</p>
      {free.map((specialty) =>
        action(fill(text.claim, { role: text[specialty] }), () => onCommand({ t: 'role-claim', specialty })),
      )}
      {SPECIALTIES.filter((role) => !mine.includes(role) && !free.includes(role)).map((specialty) =>
        action(fill(text.request, { role: text[specialty] }), () => onCommand({ t: 'role-request', specialty })),
      )}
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

// N07: whose turn, who is next, the server-clock countdown and pass.
function TurnsHud({ view, text, onCommand }: Props) {
  const turn = view.state.turn;
  if (!turn) return null;
  return (
    <section aria-label={text.turns} aria-live="polite">
      {turnLines(view, text).map((line) => (
        <p key={line}>{line}</p>
      ))}
      {turn.active === view.you && action(text.pass, () => onCommand({ t: 'turn-pass', turnId: turn.turnId }))}
    </section>
  );
}

// N08: submit, finish, give up and share for competitors; a note for spectators.
function CompetitionHud({ view, text, onCommand }: Props) {
  if (!view.state.competition) return null;
  if (!isCompetitor(view)) return <p>{text.watching}</p>;
  const me = view.state.competition.competitors.find((c) => c.participantId === view.you);
  const building = me?.status === 'building';
  return (
    <section aria-label={text.competition}>
      <output>
        {me && fill(text.attempts, { n: me.attempts })} · {me && text[me.status === 'finished' ? 'done' : me.status]}
      </output>
      {building && action(text.attempt, () => onCommand({ t: 'comp-attempt' }))}
      {building && action(text.finish, () => onCommand({ t: 'comp-finish' }))}
      {building && action(text.forfeit, () => onCommand({ t: 'comp-forfeit' }))}
      {action(text.share, () => onCommand({ t: 'comp-share' }))}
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
      <CompetitionHud {...props} />
      {isHost(view) && action(text.end, () => onCommand({ t: 'mode-end' }))}
    </>
  );
}
