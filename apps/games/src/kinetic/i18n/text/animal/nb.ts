import type en from './en.ts';

export default {
  mouse: 'Mus',
  cat: 'Katt',
  pedestrian: 'Fotgjenger',
  foodCan: 'Kattematboks',
  canOpener: 'Bokseåpner',
  detail: {
    mouse:
      'Løper til nærmeste ost den ser, og vekk fra enhver katt den ser. Den kommer gjennom åpninger der en katt ikke slipper gjennom.',
    cat: 'Jager en mus den ser og hopper på den. En rask gjenstand eller en eksplosjon i nærheten skremmer den en stund. Uten mus går den til åpen mat.',
    pedestrian: 'Går rett fram og snur ved en vegg. Etter en hard landing blir han sittende omtåket en stund.',
    foodCan: 'Lukket kattemat. Når en bokseåpner åpner den, kommer en katt for å spise.',
    canOpener: 'Åpner matbokser ved siden av seg så lenge den har strøm.',
  },
  cheeseRun: {
    title: 'Osteløpet',
    description: 'Få musa til den andre enden av gulvet.',
    hint: 'En mus løper til ost den ser.',
  },
  dinnerTime: {
    title: 'Middagstid',
    description: 'Få katten bort til matboksen.',
    hint: 'Sett bokseåpneren ved boksen og koble stikkontakten til den.',
  },
  wayHome: {
    title: 'Veien hjem',
    description: 'Få fotgjengeren tilbake til venstre side av gulvet.',
    hint: 'En fotgjenger snur ved en vegg.',
  },
  mouseHole: {
    title: 'Musehullet',
    description: 'Hold musa foran katten helt til den andre enden.',
    hint: 'En lav bjelke gir en åpning: musa kommer gjennom, katten ikke.',
  },
} satisfies typeof en;
