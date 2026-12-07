import type { PrivateMissionDraft } from '../shared/machine-custom-draft.ts';

export function downloadPrivateMission(draft: PrivateMissionDraft) {
  const data = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(data);
  const anchor = document.createElement('a');
  anchor.href = url;
  const name = draft.level.title.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'mission';
  anchor.download = name + '.private-mission.json';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
