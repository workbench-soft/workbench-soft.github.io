export default {
  mouse: 'Mouse',
  cat: 'Cat',
  pedestrian: 'Pedestrian',
  foodCan: 'Food can',
  canOpener: 'Can opener',
  detail: {
    mouse: 'Runs to the nearest cheese it can see and away from any cat it can see. It fits through gaps a cat cannot.',
    cat: 'Chases a mouse it can see and pounces on it. A fast object or a blast nearby scares it away for a while. Without a mouse it walks to open food.',
    pedestrian: 'Walks straight ahead and turns back at a wall. A hard landing leaves it sitting dazed for a while.',
    foodCan: 'Closed cat food. Once a can opener opens it, a cat walks over to eat.',
    canOpener: 'While it has power, it opens food cans next to it.',
  },
  cheeseRun: {
    title: 'Cheese run',
    description: 'Get the mouse to the far end of the floor.',
    hint: 'A mouse runs to cheese it can see.',
  },
  dinnerTime: {
    title: 'Dinner time',
    description: 'Bring the cat over to the food can.',
    hint: 'Put the can opener next to the can and wire the socket to it.',
  },
  wayHome: {
    title: 'Way home',
    description: 'Get the pedestrian back to the left side of the floor.',
    hint: 'A pedestrian turns back at a wall.',
  },
  mouseHole: {
    title: 'Mouse hole',
    description: 'Keep the mouse ahead of the cat all the way to the far end.',
    hint: 'A low beam leaves a gap the mouse fits through and the cat does not.',
  },
};
