import type en from './en.ts';

export default {
  scissors: 'Saks',
  needle: 'Nål',
  jackBox: 'Troll i eske',
  delayBox: 'Forsinkelseskasse',
  windupToy: 'Opptrekksleke',
  kettle: 'Vannkjele',
  detail: {
    scissors:
      'Klipper én gang: på HIGH eller når en del i bevegelse trykker på håndtaket. Kutter et tau ved bladene og sprekker en ballong. En reim er for seig.',
    needle: 'En fast pinne. En ballong som rører den, sprekker.',
    jackBox:
      'Drei den med en reim. Etter en halv omdreining spretter fjæren ut og kaster det som står foran. Skjøre ting knuses. Speilvend for å sikte mot venstre.',
    delayBox: 'Drei den med en reim. Etter 3 omdreininger åpnes lokket og kaster opp det som står oppå.',
    windupToy: 'Kjører i 5 sekunder og stopper. Speilvend for å kjøre mot venstre.',
    kettle: 'Sett den over en flamme. Etter 2 sekunder plystrer den med damp og sender HIGH.',
  },
  scissorsLesson: {
    title: 'Klipp',
    description: 'Sving kulen i tauet og slipp den i kurven.',
    hint: 'Knyt kulen til festet. Sett saksen på tauet og koble sensoren til den.',
  },
  needleLesson: {
    title: 'Pang, sa ballongen',
    description: 'Stikk hull på ballongen før den flyr bort.',
    hint: 'Sett nålen over ballongen.',
  },
  jackLesson: {
    title: 'Overraskelse!',
    description: 'Knus vasen.',
    hint: 'Sett trollet i esken til venstre for vasen og koble det med reim til motorhjulet.',
  },
  delayLesson: {
    title: 'Tre runder',
    description: 'Kast kulen over veggen og ned i kurven.',
    hint: 'Sett forsinkelseskassen under kulen og koble den med reim til motorhjulet.',
  },
  windupLesson: {
    title: 'Trekk den opp',
    description: 'Dytt kulen av hylla og ned i kurven.',
    hint: 'Sett opptrekksleken på hylla, til venstre for kulen.',
  },
  combined: {
    title: 'Tetid',
    description: 'Knus vasen. Stearinlyset varmer kjelen.',
    hint: 'Koble kjelen til det styrte reimhjulet, og koble reimhjulet med reim til et troll i eske til venstre for vasen.',
  },
} satisfies typeof en;
