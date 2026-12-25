import { SpaceBadge } from './SpaceBadge.tsx';
import { useState } from 'preact/hooks';
import { campaignLevelId, campaignMax, type CampaignKind } from '../../kinetic/campaign-navigation.ts';
import { campaignBrowserCopy } from './campaign-browser-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = { connected: boolean; onChoose: (id: number) => void };
export function GeneratedCampaign({ connected, onChoose }: Props) {
  const [kind, setKind] = useState<CampaignKind>('training');
  const [number, setNumber] = useState('1');
  const [message, setMessage] = useState('');
  const t = campaignBrowserCopy();
  return (
    <form
      class="campaign-generated"
      onSubmit={(event) => {
        event.preventDefault();
        const id = campaignLevelId(kind, Number(number));
        if (id === undefined) return setMessage(t.badNumber);
        setMessage('');
        if (connected) onChoose(id);
      }}
    >
      <p class="dimension-title">
        <SpaceBadge dimension="2D" /> {t.seedIntro}
      </p>
      <label>
        <span id="campaign-generated-series-label">{t.generatedSeries}</span>
        <select
          aria-labelledby="campaign-generated-series-label"
          value={kind}
          onChange={(event) => {
            setKind(event.currentTarget.value as CampaignKind);
            setMessage('');
          }}
        >
          <option value="training">{t.series.training}</option>
          <option value="remix">{t.series.remix}</option>
          <option value="power">{t.series.power}</option>
          <option value="v2">{t.series.v2}</option>
          <option value="v3">{t.series.v3}</option>
        </select>
      </label>
      <label>
        {t.generatedNumber}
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
      <p>{fill(t.range, { max: campaignMax(kind) })}</p>
      <button type="submit" disabled={!connected}>
        {t.openGenerated}
      </button>
      <output aria-live="polite">{message}</output>
    </form>
  );
}
