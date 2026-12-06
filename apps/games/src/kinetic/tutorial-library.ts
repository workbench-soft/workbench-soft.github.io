import { signal } from '@preact/signals';
import type { Kind } from '../shared/machine.ts';
import type { TutorialRecord } from './tutorial-types.ts';

type LessonLibrary = { room: string; kinds: readonly Kind[] };
const firstParts: readonly Kind[] = ['beam', 'ball'];
const circuitParts: readonly Kind[] = [...firstParts, 'manualSwitch', 'switchedWheel'];
export const tutorialLibrary = signal<LessonLibrary | undefined>(undefined);

export function lessonParts(record: TutorialRecord | undefined, room: string): readonly Kind[] | undefined {
  if (!record?.active || record.room !== room || record.index >= 11) return;
  return record.index < 8 ? firstParts : circuitParts;
}

export function updateTutorialLibrary(record: TutorialRecord | undefined, room: string) {
  const kinds = lessonParts(record, room);
  const current = tutorialLibrary.peek();
  if (current?.room === room && current.kinds === kinds) return;
  if (!kinds && !current) return;
  tutorialLibrary.value = kinds ? { room, kinds } : undefined;
}
