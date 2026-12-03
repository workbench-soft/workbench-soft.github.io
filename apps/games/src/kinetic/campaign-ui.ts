import { FIRST_CAMPAIGN } from '../shared/machine-levels.ts';
import type { EditorState } from './state.ts';
import { el, text } from './dom.ts';
import {
  campaignAddress,
  campaignLevelId,
  campaignMax,
  nextMission,
  type CampaignKind,
} from './campaign-navigation.ts';

const displayedLevel = new WeakMap<EditorState, number>();
const series = () => el<HTMLSelectElement>('campaign-kind');
const missionNumber = () => el<HTMLInputElement>('mission-number');

function updateLimit() {
  missionNumber().max = String(campaignMax(series().value as CampaignKind));
}

export function bindCampaign(s: EditorState, choose: (state: EditorState, level: number) => void) {
  el<HTMLSelectElement>('level').addEventListener('change', () =>
    choose(s, Number(el<HTMLSelectElement>('level').value)),
  );
  el('next-level').addEventListener('click', () => choose(s, nextMission(s.level)));
  series().addEventListener('change', updateLimit);
  updateLimit();
  el('mission-jump').addEventListener('submit', (event) => {
    event.preventDefault();
    const level = campaignLevelId(series().value as CampaignKind, missionNumber().valueAsNumber);
    if (level !== undefined) choose(s, level);
  });
}

function updateMissionSelect(level: number) {
  const select = el<HTMLSelectElement>('level');
  const current = String(level);
  if (select.value === current) return;
  select.querySelector('[data-generated]')?.remove();
  if (!Array.from(select.options).some((option) => option.value === current)) {
    const address = campaignAddress(level);
    if (address) {
      const label = { power: 'Power lab ', remix: 'Remix ', training: 'Mission ' }[address.kind];
      const option = new Option(label + address.number, current);
      option.dataset.generated = 'true';
      select.add(option);
    }
  }
  select.value = current;
}

export function updateCampaign(s: EditorState) {
  updateMissionSelect(s.level);
  el<HTMLButtonElement>('next-level').disabled = nextMission(s.level) === s.level;
  if (displayedLevel.get(s) !== s.level) {
    displayedLevel.set(s, s.level);
    const address = campaignAddress(s.level);
    if (address) {
      series().value = address.kind;
      missionNumber().value = String(address.number);
      updateLimit();
    }
  }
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
