import { useLayoutEffect, useState } from 'preact/hooks';
import { campaignAddress, campaignLevelId, campaignMax, type CampaignKind } from '../../kinetic/campaign-navigation.ts';
import { campaignBrowserCopy } from './campaign-browser-copy.ts';

type Props = { level: number; connected: boolean; onChoose: (level: number) => void };

export function CampaignJump({ level, connected, onChoose }: Props) {
  const initial = campaignAddress(level);
  const [kind, setKind] = useState<CampaignKind>(initial?.kind ?? 'power');
  const [number, setNumber] = useState(String(initial?.number ?? 1));
  const t = campaignBrowserCopy();
  useLayoutEffect(() => {
    const address = campaignAddress(level);
    if (!address) return;
    setKind(address.kind);
    setNumber(String(address.number));
  }, [level]);
  return (
    <form
      id="mission-jump"
      onSubmit={(event) => {
        event.preventDefault();
        const id = campaignLevelId(kind, Number(number));
        if (connected && id !== undefined && id !== level) onChoose(id);
      }}
    >
      <label htmlFor="campaign-kind">{t.seriesLabel}</label>
      <select id="campaign-kind" value={kind} onChange={(event) => setKind(event.currentTarget.value as CampaignKind)}>
        <option value="v2">{t.series.v2}</option>
        <option value="v3">{t.series.v3}</option>
        <option value="power">{t.series.power}</option>
        <option value="remix">{t.series.remix}</option>
        <option value="training">{t.series.training}</option>
      </select>
      <label htmlFor="mission-number">{t.goTo}</label>
      <input
        id="mission-number"
        type="number"
        min="1"
        max={campaignMax(kind)}
        step="1"
        value={number}
        required
        onInput={(event) => setNumber(event.currentTarget.value)}
      />
      <button type="submit" disabled={!connected}>
        {t.open}
      </button>
    </form>
  );
}
