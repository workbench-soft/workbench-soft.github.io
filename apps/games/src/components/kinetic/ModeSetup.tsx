import { useState } from 'preact/hooks';
import { BUILD_SECONDS, MODE_IDS, TURN_SECONDS, type ModeId, type ModeState } from '../../shared/machine-mode-types.ts';
import type { ModeCommand } from '../../shared/machine-mode-command.ts';
import type { ModeText } from '../../kinetic/mode-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = { state: ModeState; text: ModeText; onCommand: (cmd: ModeCommand) => void };

const seconds = (value: number, text: ModeText) => (value ? fill(text.seconds, { n: value }) : text.noLimit);

// The host picks the mode and its timers; each option carries its own description.
export function ModeSetup({ state, text, onCommand }: Props) {
  const [mode, setMode] = useState<ModeId>(state.mode);
  const [turnSeconds, setTurn] = useState(state.turnSettings?.turnSeconds ?? 60);
  const [hostRuns, setHostRuns] = useState(state.turnSettings?.runPolicy !== 'everyone');
  const [buildSeconds, setBuild] = useState(state.competitionSettings?.buildSeconds ?? 600);
  const select = () =>
    onCommand({ t: 'mode-select', mode, turnSeconds, runPolicy: hostRuns ? 'host' : 'everyone', buildSeconds });
  return (
    <fieldset class="mode-setup">
      <legend>{text.choose}</legend>
      {MODE_IDS.map((id) => (
        <label key={id}>
          <input type="radio" name="room-mode" checked={mode === id} onChange={() => setMode(id)} />
          <span>{text[id]}</span> <small>{text[`${id}Info`]}</small>
        </label>
      ))}
      {mode === 'turns' && (
        <>
          <label>
            {text.turnTime}
            <select value={turnSeconds} onChange={(e) => setTurn(Number(e.currentTarget.value))}>
              {TURN_SECONDS.map((n) => (
                <option key={n} value={n}>
                  {seconds(n, text)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <input type="checkbox" checked={hostRuns} onChange={(e) => setHostRuns(e.currentTarget.checked)} />
            <span>{text.hostRuns}</span>
          </label>
        </>
      )}
      {mode === 'competition' && (
        <label>
          {text.buildTime}
          <select value={buildSeconds} onChange={(e) => setBuild(Number(e.currentTarget.value))}>
            {BUILD_SECONDS.map((n) => (
              <option key={n} value={n}>
                {seconds(n, text)}
              </option>
            ))}
          </select>
        </label>
      )}
      <button type="button" onClick={select}>
        {text.choose}
      </button>
    </fieldset>
  );
}
