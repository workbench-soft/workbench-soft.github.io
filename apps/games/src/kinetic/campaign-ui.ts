import { FIRST_CAMPAIGN, MAX_LEVEL } from '../shared/machine-levels.ts';
import { authoredAt } from '../shared/machine-authored.ts';
import { POWER_START, isPowerLevel } from '../shared/machine-power-remix.ts';
import { REMIX_START } from '../shared/machine-remix.ts';
import type { EditorState } from './state.ts';
import { el, text } from './dom.ts';

export function bindCampaign(s: EditorState, choose: (state: EditorState, level: number) => void) {
  el<HTMLSelectElement>('level').addEventListener('change', () =>
    choose(s, Number(el<HTMLSelectElement>('level').value)),
  );
  el('next-level').addEventListener('click', () =>
    choose(
      s,
      isPowerLevel(s.level)
        ? Math.max(-MAX_LEVEL, s.level - 1)
        : s.level < -1
          ? authoredAt(s.level - 1)
            ? s.level - 1
            : POWER_START
          : Math.min(MAX_LEVEL, s.level + 1),
    ),
  );
  el('mission-jump').addEventListener('submit', (event) => {
    event.preventDefault();
    const number = el<HTMLInputElement>('mission-number').valueAsNumber;
    const kind = el<HTMLSelectElement>('campaign-kind').value;
    const start = kind === 'remix' ? REMIX_START : FIRST_CAMPAIGN;
    if (Number.isSafeInteger(number) && number >= 1)
      choose(s, kind === 'power' ? POWER_START - number + 1 : start + number - 1);
  });
}

export function updateCampaign(s: EditorState) {
  const select = el<HTMLSelectElement>('level');
  const current = String(s.level);
  if (select.value !== current) {
    select.querySelector('[data-generated]')?.remove();
    if (!Array.from(select.options).some((option) => option.value === current)) {
      const option = new Option(
        isPowerLevel(s.level)
          ? 'Power lab ' + (POWER_START - s.level + 1)
          : s.level >= REMIX_START
            ? 'Remix ' + (s.level - REMIX_START + 1)
            : 'Mission ' + (s.level - FIRST_CAMPAIGN + 1),
        current,
      );
      option.dataset.generated = 'true';
      select.add(option);
    }
    select.value = current;
  }
  const remix = s.level >= REMIX_START;
  const power = isPowerLevel(s.level);
  const number = power
    ? POWER_START - s.level + 1
    : s.level >= FIRST_CAMPAIGN
      ? s.level - (remix ? REMIX_START : FIRST_CAMPAIGN) + 1
      : 1;
  const kind = el<HTMLSelectElement>('campaign-kind');
  if ((power || s.level >= FIRST_CAMPAIGN) && document.activeElement !== kind)
    kind.value = power ? 'power' : remix ? 'remix' : 'training';
  const input = el<HTMLInputElement>('mission-number');
  if (document.activeElement !== input) input.value = String(number);
  try {
    const completed = new Set<number>(JSON.parse(localStorage.getItem('kinetic-completed') ?? '[]'));
    const completionId = remix || s.level < -1 ? s.level : number;
    if (s.won && (s.level >= FIRST_CAMPAIGN || s.level < -1) && !completed.has(completionId)) {
      completed.add(completionId);
      localStorage.setItem('kinetic-completed', JSON.stringify([...completed].slice(-2000)));
    }
    text('campaign-progress', completed.size + ' missions completed on this device');
  } catch {
    text('campaign-progress', 'Current mission progress is stored in your room.');
  }
}
