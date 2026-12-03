type CampaignProps = { completed: number | null; shared?: number };

export function CampaignProgress({ completed, shared }: CampaignProps) {
  return (
    <output id="campaign-progress">
      {completed === null
        ? 'Current mission progress is stored in your room.'
        : completed + ' missions completed on this device'}
      {shared !== undefined && <span> · {shared} missions completed in this room</span>}
    </output>
  );
}

export function PartBudget({ used, budget }: { used: number; budget: number }) {
  return (
    <div class="field">
      Parts <output id="count">{used + ' / ' + budget}</output>
    </div>
  );
}
