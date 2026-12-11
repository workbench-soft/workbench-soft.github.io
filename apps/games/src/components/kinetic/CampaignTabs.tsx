import { campaignTabsCopy } from './campaign-tabs-copy.ts';

export type CampaignTab = 'curated' | 'generated' | 'custom';
const tabs = ['curated', 'generated', 'custom'] as const;
type Props = { selected: CampaignTab; onSelect: (tab: CampaignTab) => void };
export function CampaignTabs({ selected, onSelect }: Props) {
  const t = campaignTabsCopy();
  return (
    <div class="campaign-tabs" role="tablist" aria-label={t.collection}>
      {tabs.map((tab, index) => (
        <button
          key={tab}
          type="button"
          role="tab"
          id={'campaign-tab-' + tab}
          aria-controls={'campaign-panel-' + tab}
          aria-selected={selected === tab}
          tabIndex={selected === tab ? 0 : -1}
          onClick={() => onSelect(tab)}
          onKeyDown={(event) => {
            const next =
              event.key === 'Home'
                ? 0
                : event.key === 'End'
                  ? tabs.length - 1
                  : event.key === 'ArrowRight'
                    ? (index + 1) % tabs.length
                    : event.key === 'ArrowLeft'
                      ? (index + tabs.length - 1) % tabs.length
                      : -1;
            if (next < 0) return;
            event.preventDefault();
            onSelect(tabs[next]);
            event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button')[next]?.focus();
          }}
        >
          {t[tab]}
        </button>
      ))}
    </div>
  );
}
