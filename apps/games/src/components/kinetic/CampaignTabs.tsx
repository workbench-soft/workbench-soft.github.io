export type CampaignTab = 'curated' | 'generated' | 'custom';
const tabs = [
  { id: 'curated', label: 'Curated' },
  { id: 'generated', label: 'Generated' },
  { id: 'custom', label: 'Custom' },
] as const;
type Props = { selected: CampaignTab; onSelect: (tab: CampaignTab) => void };
export function CampaignTabs({ selected, onSelect }: Props) {
  return (
    <div class="campaign-tabs" role="tablist" aria-label="Mission collection">
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          id={'campaign-tab-' + tab.id}
          aria-controls={'campaign-panel-' + tab.id}
          aria-selected={selected === tab.id}
          tabIndex={selected === tab.id ? 0 : -1}
          onClick={() => onSelect(tab.id)}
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
            onSelect(tabs[next].id);
            event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button')[next]?.focus();
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
