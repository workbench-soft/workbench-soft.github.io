import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  longPendulum: [
    'Lang pendel',
    'Henger fra den ene enden og svinger med tyngdekraften. Lengde og masse avgjør hvordan den dytter last i nærheten.',
  ],
  heavyPendulum: [
    'Tung pendel',
    'Henger fra den ene enden og svinger med tyngdekraften. Lengde og masse avgjør hvordan den dytter last i nærheten.',
  ],
  miniDomino: [
    'Minidomino',
    'En løs brikke som sender et støt videre. Høyden endrer rekkevidden, og fotavtrykket hvor lett den velter.',
  ],
  narrowDomino: [
    'Smal domino',
    'En løs brikke som sender et støt videre. Høyden endrer rekkevidden, og fotavtrykket hvor lett den velter.',
  ],
  broadDomino: [
    'Bredfotet domino',
    'En løs brikke som sender et støt videre. Høyden endrer rekkevidden, og fotavtrykket hvor lett den velter.',
  ],
  lowDomino: [
    'Lav domino',
    'En løs brikke som sender et støt videre. Høyden endrer rekkevidden, og fotavtrykket hvor lett den velter.',
  ],
  gripDomino: [
    'Domino med grep',
    'En løs brikke som sender et støt videre. Høyden endrer rekkevidden, og fotavtrykket hvor lett den velter.',
  ],
  leadDomino: [
    'Vektet domino',
    'En løs brikke som sender et støt videre. Høyden endrer rekkevidden, og fotavtrykket hvor lett den velter.',
  ],
  impactPanel: [
    'Støtpanel',
    'Et støt på den lange armen vipper panelet og sender HIGH. Utgangen slås av når panelet vipper tilbake.',
  ],
  rockerSwitch: [
    'Vektet vippebryter',
    'Et støt på den lange armen vipper panelet og sender HIGH. Utgangen slås av når panelet vipper tilbake.',
  ],
  cyclingPusher: [
    'Syklisk skyver',
    'Den begrensede aktuatoren snur i hver ende av slaget og gjentar så lenge verkstedet går.',
  ],
  cyclingLift: [
    'Syklisk løfter',
    'Den brede løfteplattformen går opp og ned igjen og igjen. Snu den oppover for å løfte last.',
  ],
  camDrive: ['Kamskive', 'Kammen gjør rotasjon om til gjentatte løft når den treffer en følger.'],
  camFollower: [
    'Kamfølger',
    'En kort fri glider. Monter den over en kam, så følger den kammen og faller tilbake med tyngdekraften.',
  ],
  compactConveyor: [
    'Kompakt transportbånd',
    'Frakter lett last over en smal åpning uten å ta plassen til et helt transportbånd.',
  ],
  ratioLift: [
    'Tostrengs løfteblokk',
    'Den høyre lasten flytter seg halvparten så langt som den venstre. Koble én last til hver port.',
  ],
  tripleLift: [
    'Trestrengs løfteblokk',
    'Den høyre lasten flytter seg en tredjedel så langt som den venstre. Bruk et lengre motvektsfall for samme løft.',
  ],
} satisfies PartTexts;
