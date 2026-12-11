import type { ArrangeText } from '../../../arrange-copy.ts';

export default {
  changed: 'Utvalget eller verkstedet er endret. Se over før du ordner på nytt.',
  sent: 'Ordning av utvalget er sendt.',
  notSent: 'Ordningen ble ikke sendt. Se over utvalget og prøv igjen.',
  moveCancelled: 'Flytting avbrutt før utvalget ble ordnet.',
  reconnect: 'Koble til på nytt for å ordne deler.',
  waitRun: 'Vent til simuleringshandlingen er lagret før du ordner deler.',
  resetRun: 'Tilbakestill simuleringen før du ordner deler.',
  viewOnly: 'Medlemmer med bare visning kan ikke ordne deler.',
  select: 'Velg redigerbare deler å ordne.',
  unsupported: 'Ordneverktøy er ikke tilgjengelige i dette rommet. Koble til på nytt for å sjekke støtte.',
  unavailable: 'Ordning er ikke tilgjengelig for dette utvalget.',
  waitEdit: 'Vent til endringen er lagret før du ordner deler.',
  left: 'Venstre kanter',
  center: 'Vannrette midter',
  right: 'Høyre kanter',
  top: 'Øvre kanter',
  middle: 'Loddrette midter',
  bottom: 'Nedre kanter',
} satisfies ArrangeText;
