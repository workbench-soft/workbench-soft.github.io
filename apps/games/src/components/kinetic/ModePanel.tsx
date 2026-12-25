import type { ModeCommand } from '../../shared/machine-mode-command.ts';
import type { ModeText } from '../../kinetic/mode-copy.ts';
import type { ModeView } from '../../kinetic/mode-client.ts';
import { isHost, playerRows } from '../../kinetic/mode-view-model.ts';
import { ModeSetup } from './ModeSetup.tsx';
import { ModePlay } from './ModePlay.tsx';

type Props = {
  view?: ModeView;
  text: ModeText;
  canPlay: boolean;
  connected: ReadonlySet<string>;
  onCommand: (cmd: ModeCommand) => void;
};

// Room game mode: setup, lobby, per-mode HUD and results. Status is in words,
// and the active turn is marked with aria-current, so nothing relies on colour.
export function ModePanel({ view, text, canPlay, connected, onCommand }: Props) {
  if (!view) return null;
  const { state } = view;
  const me = state.players.find((p) => p.participantId === view.you);
  // Free cooperation is always 'playing', so the host, or anyone while no host is recorded, may leave it.
  const host = isHost(view) || (state.mode === 'free' && !state.host);
  const canSetup = canPlay && host && (state.mode === 'free' || state.phase !== 'playing');
  return (
    <details class="mode-panel" open={state.mode !== 'free'}>
      <summary>
        {text.title}: {text[state.mode]}
        {state.mode !== 'free' && ` · ${text[state.phase]}`}
      </summary>
      <p>{text[`${state.mode}Info`]}</p>
      {state.players.length > 0 && (
        <ul aria-label={text.title}>
          {playerRows(view, text).map((row) => (
            <li key={row.id} aria-current={row.current ? 'step' : undefined}>
              {row.current && '▶ '}
              {[row.label, row.detail].filter(Boolean).join(': ')}
            </li>
          ))}
        </ul>
      )}
      {state.mode !== 'free' && state.phase === 'lobby' && canPlay && (
        <div class="mode-actions">
          {me && !isHost(view) && (
            <button
              type="button"
              aria-pressed={me.ready}
              onClick={() => onCommand({ t: 'mode-ready', ready: !me.ready })}
            >
              {text.ready}
            </button>
          )}
          {isHost(view) && (
            <button type="button" onClick={() => onCommand({ t: 'mode-start' })}>
              {text.start}
            </button>
          )}
        </div>
      )}
      {state.mode !== 'free' && state.phase !== 'lobby' && (
        <ModePlay view={view} text={text} connected={connected} onCommand={onCommand} />
      )}
      {canSetup && <ModeSetup state={state} text={text} onCommand={onCommand} />}
    </details>
  );
}
