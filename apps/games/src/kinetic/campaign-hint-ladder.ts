import { campaignNotebookCopy } from './campaign-notebook-copy.ts';
export type CampaignHintState = { hints: string[]; loading: boolean; error?: string; status?: string };
type Actions = {
  fetchFinal: (signal: AbortSignal) => Promise<string>;
  record: (stage: number) => Promise<void>;
  change: (state: CampaignHintState) => void;
};

export function campaignHintLadder(concepts: readonly [string, string], actions: Actions) {
  let active = true;
  let state: CampaignHintState = { hints: [], loading: false };
  let request: AbortController | undefined;
  const update = (next: Partial<CampaignHintState>) => {
    state = { ...state, ...next };
    if (active) actions.change(state);
  };
  const record = (stage: number) => {
    void actions.record(stage).catch(() => {
      if (active) update({ status: campaignNotebookCopy().hintNotSaved });
    });
  };
  return {
    async reveal() {
      if (!active || state.loading || state.hints.length === 3) return;
      const stage = state.hints.length + 1;
      if (stage < 3) {
        update({ hints: [...state.hints, concepts[stage - 1]], error: undefined });
        record(stage);
        return;
      }
      request = new AbortController();
      update({ loading: true, error: undefined });
      try {
        const hint = await actions.fetchFinal(request.signal);
        if (!active) return;
        update({ hints: [...state.hints, hint], loading: false });
        record(3);
      } catch {
        if (active) update({ loading: false, error: campaignNotebookCopy().hintFailed });
      }
    },
    dispose() {
      active = false;
      request?.abort();
    },
  };
}
