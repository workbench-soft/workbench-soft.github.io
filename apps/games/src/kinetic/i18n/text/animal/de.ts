import type en from './en.ts';

export default {
  mouse: 'Maus',
  cat: 'Katze',
  pedestrian: 'Fußgänger',
  foodCan: 'Futterdose',
  canOpener: 'Dosenöffner',
  detail: {
    mouse:
      'Läuft zum nächsten Käse, den sie sieht, und weg von jeder Katze, die sie sieht. Sie passt durch Lücken, die für eine Katze zu klein sind.',
    cat: 'Jagt eine Maus, die sie sieht, und springt auf sie. Ein schneller Gegenstand oder eine Explosion in der Nähe verscheucht sie eine Weile. Ohne Maus geht sie zu offenem Futter.',
    pedestrian: 'Geht geradeaus und kehrt an einer Wand um. Nach einer harten Landung sitzt er eine Weile benommen da.',
    foodCan: 'Geschlossenes Katzenfutter. Sobald ein Dosenöffner sie öffnet, kommt eine Katze zum Fressen.',
    canOpener: 'Öffnet Futterdosen neben sich, solange er Strom hat.',
  },
  cheeseRun: {
    title: 'Käselauf',
    description: 'Bring die Maus ans ferne Ende des Bodens.',
    hint: 'Eine Maus läuft zu Käse, den sie sieht.',
  },
  dinnerTime: {
    title: 'Essenszeit',
    description: 'Bring die Katze zur Futterdose.',
    hint: 'Stell den Dosenöffner neben die Dose und verbinde die Steckdose mit ihm.',
  },
  wayHome: {
    title: 'Heimweg',
    description: 'Bring den Fußgänger zurück auf die linke Seite des Bodens.',
    hint: 'An einer Wand kehrt der Fußgänger um.',
  },
  mouseHole: {
    title: 'Mauseloch',
    description: 'Halte die Maus bis zum fernen Ende vor der Katze.',
    hint: 'Ein niedriger Balken lässt eine Lücke: Die Maus passt durch, die Katze nicht.',
  },
} satisfies typeof en;
