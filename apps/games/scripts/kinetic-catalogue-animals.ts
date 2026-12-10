// G06 animals: creatures with simple minds, and the food that draws a cat.
export const ANIMAL_CATEGORY = {
  id: 'animals',
  target: 4,
  families: [
    ['mouse-and-cat', ['mouse', 'cat']],
    ['walker', ['pedestrian']],
    ['cat-food', ['foodCan']],
    ['can-opener', ['canOpener']],
  ],
} as const;
