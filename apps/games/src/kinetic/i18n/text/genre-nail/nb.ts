import type en from './en.ts';

export default {
  nail: 'Spiker',
  plank: 'Planke',
  looseWheel: 'Løst hjul',
  detail: {
    nail: 'Sett den på en løs del. Delen dreier fritt rundt spikeren. Én spiker holder én del.',
    plank: 'En løs planke. Dra i håndtaket på enden for å endre lengden. Et tau festes til den nærmeste enden.',
    looseWheel: 'Et hjul uten motor. På en spiker snurrer det rundt midten.',
  },
  plankLesson: {
    title: 'Heng den på en spiker',
    description: 'Vipp kulen av planken og ned i kurven.',
    hint: 'Sett spikeren nær venstre ende av planken. Den lange siden synker ned på pinnen, og kulen ruller av.',
  },
  wheelLesson: {
    title: 'Fritt spinn',
    description: 'Spikre fast hjulet så den fallende kulen spretter av det og ned i kassen.',
    hint: 'Sett spikeren midt i det løse hjulet. Det snurrer i stedet for å falle.',
  },
  combined: {
    title: 'Hengebro',
    description: 'Hold planken oppe så kulen ruller ned i kurven.',
    hint: 'Spikre fast venstre ende av planken, og knytt tauankeret til høyre ende.',
  },
} satisfies typeof en;
