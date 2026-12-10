import type en from './en.ts';

export default {
  bellows: 'Blåsebelg',
  hotAirBalloon: 'Varmluftsballong',
  kettle: 'Vannkoker',
  detail: {
    bellows: 'En gjenstand i bevegelse som lander på den, blåser ut luft fra tuten i {seconds} s.',
    hotAirBalloon:
      'En flamme under varmer lufta i ballongen. Etter {seconds} s er den varm og stiger, så kjøles den sakte.',
    kettle: 'En flamme under får vannet til å koke på {seconds} s. Så strømmer damp fra tuten mens flammen brenner.',
  },
  bellowsPuff: {
    title: 'Belgpust',
    description: 'Blås ut stearinlyset. Kula faller av seg selv.',
    hint: 'Sett blåsebelgen under kula og pek tuten mot lyset.',
  },
  warmLift: {
    title: 'Varm løft',
    description: 'Løft varmluftsballongen opp i det merkede feltet.',
    hint: 'Sett lyset rett under ballongen og la den bli varm.',
  },
  steamRelay: {
    title: 'Dampstafett',
    description: 'Blås ut det fjerne lyset. Det nære lyset brenner allerede.',
    hint: 'Dampen fra vannkokeren skyver kula av hylla. Ta imot den med blåsebelgen.',
  },
} satisfies typeof en;
