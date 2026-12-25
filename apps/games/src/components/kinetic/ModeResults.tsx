import { isHost, standingLine } from '../../kinetic/mode-view-model.ts';
import { action, type HudProps } from './ModeAction.tsx';
import { ModeMachines } from './ModeMachines.tsx';

// The server-ranked result table and every machine, then the next round for the host.
// Only a competition has a table: a cooperative round ends with the shared machine.
export function ModeResults({ view, text, onCommand }: HudProps) {
  const { results } = view.state;
  return (
    <section aria-label={text.results}>
      {results && (
        <>
          <h4>{text.results}</h4>
          <ol>
            {results.map((row) => (
              <li key={row.participantId}>{standingLine(view.state, row, text)}</li>
            ))}
          </ol>
          <ModeMachines view={view} text={text} />
        </>
      )}
      {isHost(view) && (
        <div class="mode-actions">
          {results && action(text.rematch, () => onCommand({ t: 'mode-round', rematch: true }))}
          {action(text.newRound, () => onCommand({ t: 'mode-round', rematch: false }))}
        </div>
      )}
    </section>
  );
}
