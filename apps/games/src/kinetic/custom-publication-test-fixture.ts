import { createCustomDraft } from '../shared/machine-custom-draft.ts';
import { createPlayerAttempt } from '../shared/machine-custom-attempt-record.ts';
import { playerChallengeFromDraft } from '../shared/machine-custom-player.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import type { CustomSubmission } from './custom-publication-files.ts';

export function customPublicationFixture(title = 'Catch'): CustomSubmission {
  const draft = createCustomDraft(
    { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] },
    { title, description: 'Catch the ball.', hint: 'Private hint', targetId: 'ball', lockedIds: [], x: 480, y: 270 },
  );
  const attempt = createPlayerAttempt(playerChallengeFromDraft(draft), [part('player-0', 'beam', 480, 300)]);
  return { schemaVersion: 1, draft, attempt };
}

export function publicationFile(value: unknown, name: string) {
  const raw = JSON.stringify(value);
  const file = new File([raw], name, { type: 'application/json' });
  // jsdom File does not implement Blob.text in all supported versions.
  Object.defineProperty(file, 'text', { value: async () => raw });
  return file;
}
