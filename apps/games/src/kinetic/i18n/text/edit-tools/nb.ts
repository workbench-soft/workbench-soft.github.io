import type { EditToolsText } from './en.ts';

export default {
  rotateLeft: 'Roter 15° mot venstre',
  rotateRight: 'Roter 15° mot høyre',
  gridSnap: 'Fest til rutenett',
  off: 'Av',
  gearSnap: 'Fest tannhjul / tannstang',
  gearTitle: 'Avstanden til tannhjul og tannstenger i nærheten går foran rutenettet.',
  gearHelp: 'Retter inn tannhjul eller tannstenger i nærheten; koble dem separat.',
  selected: {
    one: '{n} del valgt',
    few: '{n} deler valgt',
    many: '{n} deler valgt',
    other: '{n} deler valgt',
  },
  primaryNamed: 'Hoveddel: {name}',
  primary: 'Hoveddel',
  selectAll: 'Velg alle redigerbare',
  clearSelection: 'Fjern utvalg',
  selectMultiple: 'Velg flere deler',
  partsInSelection: 'Deler i utvalget',
  groupHelp:
    'Flytt, kopier, dupliser eller slett de valgte delene samlet. Velg én del for å rotere den eller endre innstillinger og tilkoblinger. Egenskapene under gjelder hoveddelen.',
} satisfies EditToolsText;
