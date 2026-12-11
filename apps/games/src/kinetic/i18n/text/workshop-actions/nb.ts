import type { WorkshopActionsText } from '../../../workshop-actions-copy.ts';

export default {
  poseRange: 'Posisjon eller rotasjon er utenfor det støttede området.',
  poseLimit: 'Delen kan ikke flyttes lenger i den retningen.',
  newMissionLocal:
    'Starte et nytt oppdrag i dette lokale prosjektet? Det erstatter dagens design. Tidligere versjoner kan fortsatt gjenopprettes.',
  newMissionShared: 'Starte et nytt oppdrag? Det erstatter den delte tegningen for alle.',
  pressChanged: 'Kjøre- eller kontrolltilstanden er endret. Se på den nyeste tilstanden.',
  pressSent: 'Trykket er sendt til serveren.',
  pressNotSent: 'Trykket ble ikke sendt.',
  builder: 'Bygger {id}',
  emptyFavorites: 'Ingen favoritter ennå. Velg «Alle deler» og bruk favorittstjernen.',
  emptyRecent: 'Ingen nylige deler ennå. Velg «Alle deler» og velg en del.',
  emptyMatch: 'Ingen deler passer. Endre filtrene.',
  pasteTooLarge: 'Utvalgsteksten er for stor. Hold den under 128 KiB UTF-8-tekst.',
  pasteUnreadable: 'Det som ble limt inn, er ikke et støttet Kinetic-utvalg.',
  pasteChanged: 'Utvalgsteksten er endret. Se over den før du limer inn.',
  pasteReading: 'Leser utvalget fra utklippstavlen…',
  pasteCancelled: 'Innliming avbrutt fordi utvalget, verkstedet eller visningen ble endret. Prøv igjen.',
  pasteUnavailable: 'Ingen tilgang til utklippstavlen. Lim inn utvalgsteksten nedenfor og velg «Lim inn tekst».',
} satisfies WorkshopActionsText;
