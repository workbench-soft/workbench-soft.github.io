// G06 animals: creatures with simple minds, the food that draws a cat and the monkey's banana.
export const ANIMAL_CATEGORY = {
  id: 'animals',
  target: 7,
  families: [
    ['mouse-and-cat', ['mouse', 'cat']],
    ['walker', ['pedestrian']],
    ['cat-food', ['foodCan']],
    ['can-opener', ['canOpener']],
    ['monkey-bike', ['monkeyBike', 'banana']],
    ['curtain', ['curtain']],
    ['lizard', ['lizard']],
  ],
} as const;
