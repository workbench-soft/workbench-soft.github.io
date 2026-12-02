import { FIRST_CAMPAIGN, MAX_LEVEL } from '../shared/machine-levels.ts';
import { authoredAt } from '../shared/machine-authored.ts';
import type { EditorState } from './state.ts';
import { el, text } from './dom.ts';

export function bindCampaign(s: EditorState, choose: (state: EditorState, level: number) => void) {
  el<HTMLSelectElement>('level').addEventListener('change', () =>
    choose(s, Number(el<HTMLSelectElement>('level').value)),
  );
  el('next-level').addEventListener('click', () =>
    choose(
      s,
      s.level < -1 ? (authoredAt(s.level - 1) ? s.level - 1 : FIRST_CAMPAIGN) : Math.min(MAX_LEVEL, s.level + 1),
    ),
  );
  el('mission-jump').addEventListener('submit', (event) => {
    event.preventDefault();
    const number = el<HTMLInputElement>('mission-number').valueAsNumber;
    if (Number.isSafeInteger(number) && number >= 1) choose(s, FIRST_CAMPAIGN + number - 1);
  });
}

export function updateCampaign(s: EditorState) {
  const select = el<HTMLSelectElement>('level');
  const current = String(s.level);
  if (select.value !== current) {
    select.querySelector('[data-generated]')?.remove();
    if (!Array.from(select.options).some((option) => option.value === current)) {
      const option = new Option('Mission ' + (s.level - FIRST_CAMPAIGN + 1), current);
      option.dataset.generated = 'true';
      select.add(option);
    }
    select.value = current;
  }
  const number = s.level >= FIRST_CAMPAIGN ? s.level - FIRST_CAMPAIGN + 1 : 1;
  const input = el<HTMLInputElement>('mission-number');
  if (document.activeElement !== input) input.value = String(number);
  try {
    const completed = new Set<number>(JSON.parse(localStorage.getItem('kinetic-completed') ?? '[]'));
    const completionId = s.level < -1 ? s.level : number;
    if (s.won && (s.level >= FIRST_CAMPAIGN || s.level < -1) && !completed.has(completionId)) {
      completed.add(completionId);
      localStorage.setItem('kinetic-completed', JSON.stringify([...completed].slice(-2000)));
    }
    text('campaign-progress', completed.size + ' missions completed on this device');
  } catch {
    text('campaign-progress', 'Current mission progress is stored in your room.');
  }
}
