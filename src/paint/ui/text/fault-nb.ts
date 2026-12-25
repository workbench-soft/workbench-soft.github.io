import type { FaultCopy } from './fault-en';

export const nb: FaultCopy = {
  connection: 'Får ikke kontakt med tjenesten. Eksporter en kopi for å beholde arbeidet.',
  storage: 'Lokal lagring av delte prosjekter er ikke tilgjengelig. Eksporter en kopi før du går ut.',
  access: 'Redigeringstilgangen er endret. Eksporter en kopi for å beholde ubekreftede endringer.',
  conflict:
    'Det delte dokumentet er endret på en måte editoren ikke kan bruke. Redigeringen er satt på pause. Eksporter en kopi.',
  projection: 'Delte endringer kunne ikke vises. Redigeringen er satt på pause. Eksporter en kopi før du går ut.',
  commit: 'En endring kunne ikke deles. Redigeringen er satt på pause. Eksporter en kopi før du går ut.',
  rejectedDraft:
    'Tjeneren avviste en endring etter en annen redigering. Utkastet ditt er lagret på enheten. Gå ut, og åpne kopien i lagrede delte prosjekter for å eksportere eller forkaste den. Her vises det gjeldende bildet på tjeneren.',
  rejectedCopy:
    'Denne skrivebeskyttede kopien har den avviste endringen. Eksporter den før du forkaster den. Bildet på tjeneren er uendret.',
  paused: 'Delt redigering er satt på pause. Eksporter arbeidet, eller gå ut og bli med igjen.',
  wait: 'Vent til de delte endringene er lagret.',
  viewOnly: 'Delt prosjekt, bare visning.',
  unlockDelete: 'Lås opp laget før du sletter det.',
  unlockChange: 'Lås opp laget før du endrer det.',
  finishFirst: 'Fullfør redigeringen før du endrer delte lag.',
  tooMany: 'Det delte prosjektet har for mange slettede lag. Lagre et kontrollpunkt og prøv igjen.',
  rejectedFirst: 'Eksporter eller forkast først den avviste endringen i lagrede delte prosjekter.',
  toolOff: 'Verktøyet er ikke tilgjengelig i dette rommet eller med denne tilkoblingen.',
  notYet: 'Handlingen er ikke tilgjengelig i dette delte prosjektet ennå.',
  readOnly: 'Denne kopien av det delte prosjektet er skrivebeskyttet.',
  lastLayer: 'Det siste delte laget kan ikke fjernes.',
  broken: 'Den delte endringen ble ikke brukt. Prøv igjen.',
  saveFirst: 'Lagre det lokale prosjektet før du blir med. Gjenopprettingskopien kunne ikke lagres.',
  exportFailed: 'Kunne ikke eksportere det delte prosjektet.',
};
