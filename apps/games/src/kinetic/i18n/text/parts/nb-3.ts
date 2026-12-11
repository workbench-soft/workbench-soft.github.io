import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  pneumaticPiston: [
    'Pneumatisk stempel',
    'Lufttrykk skyver et stempel på 10 cm² ut langs høyre akse, opptil 150 px. Når luften slippes ut, trekker en fjær det tilbake.',
  ],
  pneumaticLift: [
    'Bredt pneumatisk stempel',
    'Et stempel på 20 cm² med 120 px slag og dobbel kraft. Snu det oppover for å løfte en last.',
  ],
  manualButton: [
    'Pulsknapp',
    'Trykk under kjøring eller pause for å sende en puls på seks tikk, så går den selv tilbake til LOW. Et nytt trykk starter pulsen på nytt.',
  ],
  offsetLever: ['Forskjøvet vippearm', 'En lang høyre arm faller med tyngdekraften rundt en aksel til venstre.'],
  reverseOffsetLever: ['Motsatt forskjøvet vippearm', 'En lang venstre arm faller rundt en aksel til høyre.'],
  limitedHinge: ['Begrenset hengsel', 'En hengslet arm med en smal mekanisk svinggrense.'],
  rigidMount: ['Stiv brakett', 'Fest én løs last til denne braketten i nåværende posisjon og vinkel.'],
  rigidLift: [
    'Stiv løftebrakett',
    'Sveis en løs last til den drevne braketten for å løfte den uten at den forskyver seg.',
  ],
  rackRail: [
    'Tannstangvogn',
    'Sett et tannhjul ved siden av tannstangen for å gjøre rotasjon om til 120 piksler begrenset bevegelse.',
  ],
  slideCarriage: ['Fri glidevogn', 'Glir langs høyre akse med tyngdekraft eller ytre krefter og kan ikke rotere.'],
  linearPusher: ['Lineær skyver', 'Skyver langs høyre akse, opptil 150 piksler, med begrenset motorkraft.'],
  liftingCarriage: ['Tung løftevogn', 'En saktere, sterkere lineær aktuator. Snu den oppover for å løfte.'],
  reversibleWinch: [
    'Vendbar vinsj',
    'Koble til ett signal: HIGH sveiver inn, LOW slipper ut, uten ledning holder trommelen. Opptil 180 px ekstra vaier, høyst 480 px.',
  ],
  lightWinch: ['Rask vinsj', 'Sveiver inn et tau med opptil 100 px/s og drar med høyst 45 N.'],
  heavyWinch: ['Tung vinsj', 'Sveiver inn et tau med opptil 50 px/s og drar med høyst 160 N.'],
  liftingBlock: [
    'Motvektsblokk',
    'Heng to løse laster under de to portene. Den tyngste kan løfte den letteste i forholdet 1:1.',
  ],
  softSpring: [
    'Myk fjæranker',
    'Koble til en løs last. Hvilelengden settes ved tilkobling, frekvens og demping styrer sammentrykking og strekk.',
  ],
  stiffSpring: [
    'Stiv fjæranker',
    'Koble til en løs last. Hvilelengden settes ved tilkobling, frekvens og demping styrer sammentrykking og strekk.',
  ],
  dampedSpring: [
    'Dempet fjæringsanker',
    'Koble til en løs last. Hvilelengden settes ved tilkobling, frekvens og demping styrer sammentrykking og strekk.',
  ],
  pressureSwitch: [
    'Trykkbryter · 2 kg',
    'Solid trykkplate. HIGH så lenge legemer som berører den veier minst 2 kg til sammen.',
  ],
} satisfies PartTexts;
