import type { ModeCommand } from '../../shared/machine-mode-command.ts';
import type { ModeText } from '../../kinetic/mode-copy.ts';
import type { ModeView } from '../../kinetic/mode-client.ts';
import { isHost, standingLine } from '../../kinetic/mode-view-model.ts';

type Props = { view: ModeView; text: ModeText; onCommand: (cmd: ModeCommand) => void };

// The server-ranked result table, then rematch or a new round for the host.
export function ModeResults({ view, text, onCommand }: Props) {
  return (
    <section aria-label={text.results}>
      <h4>{text.results}</h4>
      <ol>
        {(view.state.results ?? []).map((row) => (
          <li key={row.participantId}>{standingLine(view.state, row, text)}</li>
        ))}
      </ol>
      {isHost(view) && (
        <div class="mode-actions">
          <button type="button" onClick={() => onCommand({ t: 'mode-round', rematch: true })}>
            {text.rematch}
          </button>
          <button type="button" onClick={() => onCommand({ t: 'mode-round', rematch: false })}>
            {text.newRound}
          </button>
        </div>
      )}
    </section>
  );
}
