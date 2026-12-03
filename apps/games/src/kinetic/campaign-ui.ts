import { FIRST_CAMPAIGN } from '../shared/machine-levels.ts';
import type { EditorState } from './state.ts';
import { el, text } from './dom.ts';
import { campaignAddress, nextMission } from './campaign-navigation.ts';

export function bindCampaign(s: EditorState, choose: (state: EditorState, level: number) => void) {
  el('next-level').addEventListener('click', () => choose(s, nextMission(s.level)));
}

export function updateCampaign(s: EditorState) {
  try {
    const completed = new Set<number>(JSON.parse(localStorage.getItem('kinetic-completed') ?? '[]'));
    const address = campaignAddress(s.level);
    const completionId = address?.kind === 'training' ? address.number : s.level;
    if (s.won && (s.level >= FIRST_CAMPAIGN || s.level < -1) && !completed.has(completionId)) {
      completed.add(completionId);
      localStorage.setItem('kinetic-completed', JSON.stringify([...completed].slice(-2000)));
    }
    text('campaign-progress', completed.size + ' missions completed on this device');
  } catch {
    text('campaign-progress', 'Current mission progress is stored in your room.');
  }
}
