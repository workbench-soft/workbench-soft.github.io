import { parseReplayDocument, REPLAY_DOCUMENT_BYTES, type ReplayDocument } from '../shared/machine-replay-document.ts';

export async function readReplayFile(file: File) {
  if (file.size > REPLAY_DOCUMENT_BYTES) throw Error('Replay files must be at most 256 KiB.');
  try {
    return parseReplayDocument(await file.text());
  } catch (error) {
    if (error instanceof SyntaxError) throw Error('Choose a valid Kinetic replay JSON file.', { cause: error });
    throw error;
  }
}
export function downloadReplay(raw: string, name: string) {
  const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = (name.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'workshop') + '.kinetic-replay.json';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function namedReplay(replay: ReplayDocument, name: string): ReplayDocument {
  if (!name.trim() || name.trim().length > 80) throw Error('Use a replay name from 1 to 80 characters.');
  return { ...replay, blueprint: { ...replay.blueprint, name: name.trim() } };
}
