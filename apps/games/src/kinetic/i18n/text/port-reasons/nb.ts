import type { PortReasonsText } from '../../../port-reasons-copy.ts';

export default {
  reconnect: 'Koble til på nytt før du endrer koblinger.',
  viewer: 'Tilskuere kan se på porter, men kan ikke endre koblinger.',
  reset: 'Tilbakestill simuleringen før du endrer koblinger.',
  control: 'Vent til simuleringskommandoen er ferdig før du endrer koblinger.',
  localSaving: 'Vent til det lokale prosjektet er ferdig lagret.',
  localRecover: 'Gjenopprett eller åpne det lokale prosjektet på nytt før du endrer koblinger.',
  protocol: 'Romredigering er ikke tilgjengelig. Koble til på nytt før du endrer koblinger.',
  storageError: 'Lokal redigeringslagring er ikke tilgjengelig. Last inn på nytt før du endrer koblinger.',
  storageOpening: 'Åpner lokal redigeringslagring før du kan endre koblinger.',
  pending: 'Vent på den ventende endringen før du endrer koblinger.',
  group: 'Velg én del for å velge porter og koblinger for den.',
  channelMismatch: '{first} og {second} har ulike koblingstyper. Velg porter som passer.',
  sameDirection:
    'Disse portene har samme retning. Koble en utgang til en inngang, eller et anker til en bevegelig last.',
  automaticPair: 'Dette paret bruker {pair}. Velg portene som foreslås, eller endre delene eller avstanden.',
  hoistLoad: 'En heis trenger en bevegelig last. Velg en ball, en kasse eller en annen løs gjenstand.',
  moveLoad: 'Flytt lasten innen rekkevidde. {rule}',
  mountLoad: 'Et stivt feste trenger en bevegelig last. Velg en løs gjenstand, ikke et annet feste eller en fast del.',
  anchorLoad: 'Et tauanker trenger en bevegelig last. Velg en løs gjenstand, ikke et annet anker.',
  driveSpacing: 'Juster drivavstanden. {rule}',
  driveMatch:
    'Drivportene må passe sammen. Koble et tannhjul til et tannhjul eller en tannstang, og en reimskive til en reimskive.',
  airPorts: 'Velg LUFT UT og LUFT INN, og flytt så delene innen rekkevidde. {rule}',
  signalPorts:
    'Signaldeler trenger en signal-UT og en vanlig, SET- eller RESET-inngang. Velg signalportene deres og en del som passer.',
  bothFixed: 'Begge delene står fast. En fjær trenger minst én bevegelig gjenstand.',
  suspension: 'Denne opphengsporten trenger en bevegelig last. Velg en løs gjenstand og fjærpunktet dens.',
  noPart: 'Velg en eksisterende del og port før du kobler.',
  samePart: 'Velg en annen del, eller avbryt denne koblingen.',
  linkLimit: 'Scenen har nådd grensen for koblinger. Fjern en kobling før du legger til en ny.',
  pairExists: 'Disse delene er allerede koblet. Velg koblingen nedenfor for å se på eller fjerne den.',
  allowance:
    'Oppdragets kvote for denne koblingstypen er brukt opp. Fjern en kobling av denne typen eller velg et annet oppsett.',
  reserved:
    'En eksisterende kobling bruker dette endepunktet. Sjekk koblingene og frigjør endepunktet før du prøver igjen.',
  full: '{port} er full. Fjern en av koblingene eller velg en annen port.',
  signalCycle: 'Denne signalveien ville lage en kombinatorisk sløyfe. Bryt sløyfen eller bruk et taktregister.',
  driveCycle: 'Denne driften ville lukke en låst sløyfe. Fjern en drivkobling før du kobler disse delene.',
  airCycle: 'Denne luftslangen ville lage en trykksløyfe. Bryt returveien eller velg en annen inngang.',
  cableTaken: 'Den lasten henger allerede i et tau eller en heis. Koble fra kabelen før du fester en heis.',
} satisfies PortReasonsText;
