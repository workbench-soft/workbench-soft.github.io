import { useState } from 'preact/hooks';
import { campaignLevelId, campaignMax, type CampaignKind } from '../../kinetic/campaign-navigation.ts';

type Props = { connected: boolean; onChoose: (id: number) => void };
export function GeneratedCampaign({ connected, onChoose }: Props) {
  const [kind, setKind] = useState<CampaignKind>('training');
  const [number, setNumber] = useState('1');
  const [message, setMessage] = useState('');
  return (
    <form
      class="campaign-generated"
      onSubmit={(event) => {
        event.preventDefault();
        const id = campaignLevelId(kind, Number(number));
        if (id === undefined) return setMessage('Enter a whole mission number within this series.');
        setMessage('');
        if (connected) onChoose(id);
      }}
    >
      <p>Choose a repeatable mission seed. Each series preserves its original seed numbering.</p>
      <label>
        <span id="campaign-generated-series-label">Generated series</span>
        <select
          aria-labelledby="campaign-generated-series-label"
          value={kind}
          onChange={(event) => {
            setKind(event.currentTarget.value as CampaignKind);
            setMessage('');
          }}
        >
          <option value="training">Gravity training</option>
          <option value="remix">Invention remix</option>
          <option value="power">Power lab</option>
          <option value="v2">Generator V2</option>
        </select>
      </label>
      <label>
        Generated mission number
        <input
          type="number"
          required
          min="1"
          max={campaignMax(kind)}
          step="1"
          value={number}
          onInput={(event) => setNumber(event.currentTarget.value)}
        />
      </label>
      <p>Available range: 1 to {campaignMax(kind)}.</p>
      <button type="submit" disabled={!connected}>
        Open generated mission
      </button>
      <output aria-live="polite">{message}</output>
    </form>
  );
}
