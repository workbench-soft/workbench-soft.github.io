import { isHost, turnLines } from '../../kinetic/mode-view-model.ts';
import { action, TimeLeft, type HudProps } from './ModeAction.tsx';
import { CompetitionHud } from './ModeCompetition.tsx';
import { ModeResults } from './ModeResults.tsx';
import { RolesHud } from './ModeRoles.tsx';

// N07: whose turn, who is next, the server-clock countdown and pass.
function TurnsHud({ view, text, onCommand }: HudProps) {
  const turn = view.state.turn;
  if (!turn) return null;
  return (
    <section aria-label={text.turns}>
      <div aria-live="polite">
        {turnLines(view, text).map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <TimeLeft deadline={turn.deadline} view={view} text={text} />
      {turn.active === view.you && action(text.pass, () => onCommand({ t: 'turn-pass', turnId: turn.turnId }))}
    </section>
  );
}

export function ModePlay(props: HudProps & { connected: ReadonlySet<string> }) {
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
