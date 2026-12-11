import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  switchedBelt: ['Styrt transportbånd', 'Begynner å gå når et signal kommer.'],
  switchedHamster: ['Utløst hamsterhjul', 'Hamsteren løper mens inngangen er HIGH og stopper straks ved LOW.'],
  switchedWheel: ['Styrt motorhjul', 'Begynner å snurre når et signal kommer.'],
  andGate: ['AND-port', 'Krever signal fra to ulike innganger før den slår seg på.'],
  orGate: ['OR-port', 'Slår seg på når en av opptil to innganger sender signal.'],
  xorGate: ['XOR-port', 'Krever to tilkoblede innganger. På bare når nøyaktig én er HIGH.'],
  nandGate: ['NAND-port', 'Krever to tilkoblede innganger. På med mindre begge er HIGH.'],
  norGate: ['NOR-port', 'Krever to tilkoblede innganger. På bare når begge er LOW.'],
  notGate: ['NOT-port', 'Snur en tilkoblet inngang: på til inngangen slås på, så av.'],
  gearTorqueLight: ['Lett motortannhjul', 'Drevet aksel med mål på 3 rad/s og høyst 8 N m dreiemoment.'],
  gearTorqueHeavy: ['Kraftig motortannhjul', 'Drevet aksel med mål på 3 rad/s og høyst 240 N m dreiemoment.'],
  pulleyTorqueLight: ['Lett motorskive', 'Drevet aksel med mål på 3 rad/s og høyst 8 N m dreiemoment.'],
  pulleyTorqueHeavy: ['Kraftig motorskive', 'Drevet aksel med mål på 3 rad/s og høyst 240 N m dreiemoment.'],
  lightFrictionClutch: [
    'Lett friksjonsclutch',
    'HIGH kobler inn opptil 4 N m per reim på clutchakselen. Mer last slurer. LOW eller ingen ledning slipper reimene, så lastene ruller fritt.',
  ],
  heavyFrictionClutch: [
    'Tung friksjonsclutch',
    'HIGH kobler inn opptil 24 N m per reim på clutchakselen. Mer last slurer. LOW eller ingen ledning slipper reimene, så lastene ruller fritt.',
  ],
} satisfies PartTexts;
