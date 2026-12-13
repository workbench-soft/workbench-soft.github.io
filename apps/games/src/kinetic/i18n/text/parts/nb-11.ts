import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  shortSlackAnchor: [
    'Tauanker med slakk',
    'Gir det nye tauet 42 px slakk innenfor største lengde. Lasten beveger seg fritt til tauet er stramt.',
  ],
  longSlackAnchor: [
    'Tauanker med mye slakk',
    'Gir det nye tauet 94 px slakk innenfor største lengde. Gi mer plass før lasten svinger.',
  ],
  launchSpring: [
    'Forspent trykkfjær',
    'Fjæren starter sammentrykt og skyver tilkoblet last unna til den når hvilelengden.',
  ],
  retractSpring: [
    'Forspent strekkfjær',
    'Fjæren starter strukket og drar den tilkoblede lasten innover mot hvilelengden.',
  ],
  marbleBasket: [
    'Kurv for klinkekuler',
    'En åpen beholder med fast bunn og to sidevegger som holder på last som kommer.',
  ],
  paddedBasket: [
    'Polstret lastekurv',
    'En åpen beholder med fast bunn og to sidevegger som holder på last som kommer.',
  ],
  wideBasket: ['Bred lastebeholder', 'En åpen beholder med fast bunn og to sidevegger som holder på last som kommer.'],
  marbleSizer: [
    'Sorteringsspalte for klinkekuler',
    'En sorteringsspalte slipper gjennom last som passer og fanger større last på de skrå kjevene.',
  ],
  squareSizer: [
    'Sorteringsspalte for kasser',
    'En sorteringsspalte slipper gjennom last som passer og fanger større last på de skrå kjevene.',
  ],
  lightScale: ['Lett lastevekt', 'En solid veieplattform. HIGH så lenge lasten på den når den merkede massen.'],
  heavyScale: ['Tung lastevekt', 'En solid veieplattform. HIGH så lenge lasten på den når den merkede massen.'],
  finishBell: ['Målklokke', 'Et slag ringer i klokka og sender lett last tilbake i spill.'],
  finishGong: ['Målgong', 'Et bredere mål med dypere klang og mildere sprett enn klokka.'],
  finishSensor: ['Målstråle', 'Strålen melder HIGH når last krysser den, og nullstilles ved Reset.'],
  finishCounter: ['Målteller · 2', 'Teller stigende innganger og holder HIGH fra den andre pulsen til Reset.'],
  finishFlag: ['Målflagg', 'Står stille til en HIGH-inngang senker flagget. Reset heiser det igjen.'],
  squeakPad: ['Pipepute', 'En myk, fjærende målpute som piper når en last lander på den.'],
} satisfies PartTexts;
