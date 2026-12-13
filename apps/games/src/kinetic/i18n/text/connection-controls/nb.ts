import type en from './en.ts';

export default {
  connectTo: 'Koble til {port}',
  disconnectAll: 'Koble alle lenker fra valgt del',
  wires: 'Ledninger',
  output: 'Valgt utgang',
  drives: 'Drivverk',
  ropes: 'Tau',
  hoses: 'Luftslanger',
  welds: 'Stive ledd',
  overlap: {
    one: '{n} overlappende del er markert. Se etter utilsiktede kollisjoner før du kjører.',
    few: '{n} overlappende deler er markert. Se etter utilsiktede kollisjoner før du kjører.',
    many: '{n} overlappende deler er markert. Se etter utilsiktede kollisjoner før du kjører.',
    other: '{n} overlappende deler er markert. Se etter utilsiktede kollisjoner før du kjører.',
  },
  hoist: 'Taljen trenger to ulike laster under venstre og høyre port ved tilkoblingslengdene.',
  rope: 'Et tau er ugyldig eller strukket over maks lengde. Flytt endene nærmere.',
  transmission: 'Noen tannhjul eller trinser er utenfor rekkevidde. Juster avstanden før du kjører.',
  picker: 'Tilkoblinger for valgt del',
  choose: 'Velg en tilkobling',
  remove: 'Fjern valgt tilkobling',
} satisfies typeof en;
