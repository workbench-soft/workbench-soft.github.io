import type en from './en.ts';

export default {
  noSignal: 'Ingen digitalt signal.',
  changed: 'Simuleringen endret seg. Ta opp den gjeldende kjøringen på nytt.',
  partGone: 'Denne delen er ikke lenger tilgjengelig. Velg en annen del.',
  interrupted: 'Tilkoblingen ble brutt. Koble til på nytt for å fortsette inspeksjonen.',
  off: 'Av. Slå på for å inspisere ekte fysikk uten å endre maskinen.',
  reconnect: 'Koble til på nytt for å fortsette direkteinspeksjonen.',
  unsupported: 'Direkteinspeksjon er ikke tilgjengelig i dette rommet. Koble til på nytt for å sjekke.',
  select: 'Velg en del for å inspisere bevegelse, kontakter og signal.',
  hidden: 'Inspeksjonen tar pause mens siden er skjult.',
  active: 'Direkteinspeksjon er på. Målingene oppdateres opptil fire ganger i sekundet.',
  waiting: 'Venter på gjeldende simuleringstilstand for den valgte delen…',
  removed: 'Fjernet del',
} satisfies typeof en;
