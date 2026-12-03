export function CampaignProgress({ completed }: { completed: number | null }) {
  return (
    <output id="campaign-progress">
      {completed === null
        ? 'Current mission progress is stored in your room.'
        : completed + ' missions completed on this device'}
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
