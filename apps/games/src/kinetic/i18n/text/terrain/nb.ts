import type en from './en.ts';

export default {
  wall: 'Inne i en vegg. Flytt delen til et ledig sted.',
  noBuild: 'Byggeforbud. Ingen deler i det skraverte feltet.',
  buildOnly: 'Bygg bare inne i de merkede feltene.',
  socketOnly: 'I dette oppdraget går deler bare i nisjer.',
  socketKind: 'Denne nisjen tar: {kinds}.',
  socketTaken: 'Denne nisjen har allerede en del. Fjern den først.',
  adjustRange: 'Denne delen kan bare dreies eller skyves innenfor det merkede området.',
  unused: {
    one: 'Bruk alle delene før kjøring: {n} del er igjen.',
    few: 'Bruk alle delene før kjøring: {n} deler er igjen.',
    many: 'Bruk alle delene før kjøring: {n} deler er igjen.',
    other: 'Bruk alle delene før kjøring: {n} deler er igjen.',
  },
  socketEmpty: 'Fyll den merkede nisjen før kjøring.',
  hazard: 'Kula traff en faresone. Endre ruten og kjør igjen.',
  gateOrder: 'Kula gikk gjennom port {gate} for tidlig. Ta portene i rekkefølge.',
  rejected: 'Serveren avviste trekket: {reason}',
} satisfies typeof en;
