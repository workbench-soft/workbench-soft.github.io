import { afterEach, expect, it } from 'vitest';
import { effect } from '@preact/signals';
import { lessonParts, tutorialLibrary, updateTutorialLibrary } from './tutorial-library.ts';
import { tutorialAt, tutorialRoom } from './tutorial-test-fixtures.ts';
import { LibraryOptions } from '../components/kinetic/LibraryOptions.tsx';
import { defaultLibraryFilter } from './library-model.ts';
import { libraryElements } from './library-vnode-test-support.ts';

afterEach(() => {
  tutorialLibrary.value = undefined;
});

it('starts with two relevant parts and introduces circuit parts at the connection lesson', () => {
  expect(lessonParts(tutorialAt(0), tutorialRoom)).toEqual(['beam', 'ball']);
  expect(lessonParts(tutorialAt(7), tutorialRoom)).toEqual(['beam', 'ball']);
  expect(lessonParts(tutorialAt(8), tutorialRoom)).toEqual(['beam', 'ball', 'manualSwitch', 'switchedWheel']);
});

it('restores the full library after completion, stopping, or leaving the tutorial room', () => {
  expect(lessonParts(tutorialAt(11), tutorialRoom)).toBeUndefined();
  expect(lessonParts(tutorialAt(2, { active: false }), tutorialRoom)).toBeUndefined();
  expect(lessonParts(tutorialAt(2), 'other-room')).toBeUndefined();
});

it('notifies the parts grid only when its collection changes', () => {
  let renders = 0;
  const dispose = effect(() => {
    void tutorialLibrary.value;
    renders++;
  });
  updateTutorialLibrary(tutorialAt(0), tutorialRoom);
  updateTutorialLibrary(tutorialAt(1), tutorialRoom);
  updateTutorialLibrary(tutorialAt(1, { achieved: true }), tutorialRoom);
  expect(renders).toBe(2);
  updateTutorialLibrary(tutorialAt(8), tutorialRoom);
  expect(renders).toBe(3);
  dispose();
});

it('keeps All parts, Favorites and Recent available during guided practice', () => {
  const nodes = libraryElements(
    LibraryOptions({
      filter: defaultLibraryFilter,
      scope: 'lesson',
      hasUnavailable: false,
      hasLesson: true,
      onFilter() {},
      onScope() {},
    }),
  );
  const options = nodes.filter((node) => node.type === 'option').map((node) => node.props.value);
  expect(options).toEqual(expect.arrayContaining(['lesson', 'all', 'favorites', 'recent']));
});
