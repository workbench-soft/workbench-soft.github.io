import { useLayoutEffect, useState } from 'preact/hooks';
import { campaignAddress, campaignLevelId, campaignMax, type CampaignKind } from '../../kinetic/campaign-navigation.ts';

type Props = { level: number; connected: boolean; onChoose: (level: number) => void };

export function CampaignJump({ level, connected, onChoose }: Props) {
  const initial = campaignAddress(level);
  const [kind, setKind] = useState<CampaignKind>(initial?.kind ?? 'power');
  const [number, setNumber] = useState(String(initial?.number ?? 1));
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
      <label htmlFor="campaign-kind">Mission series</label>
      <select id="campaign-kind" value={kind} onChange={(event) => setKind(event.currentTarget.value as CampaignKind)}>
        <option value="v2">Generator V2</option>
        <option value="power">Power lab</option>
        <option value="remix">Invention remix</option>
        <option value="training">Gravity training</option>
      </select>
      <label htmlFor="mission-number">Go to mission number</label>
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
        Open mission
      </button>
    </form>
  );
}
