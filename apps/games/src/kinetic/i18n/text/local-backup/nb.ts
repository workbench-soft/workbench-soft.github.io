import type { LocalBackupText } from '../../../local-backup-copy.ts';

export default {
  invalidAutosave: 'Ugyldig autolagring',
  invalidAutosaveRoom: 'Ugyldig rom for autolagring',
  loading: 'Laster lokal gjenoppretting…',
  saved: 'Lokal gjenopprettingskopi lagret.',
  none: 'Ingen lokal gjenopprettingskopi ennå.',
  failed: 'Lokal autolagring mislyktes. Nettrommet er ikke berørt.',
  invalidDesign: 'Ugyldig design; lokal gjenoppretting ble ikke oppdatert.',
  autosaveName: 'Autolagring av verksted {room}',
  tooLarge: 'Tegningsfilen er for stor',
  invalidId: 'Ugyldig sikkerhetskopi-ID',
  limit: 'Grensen for sikkerhetskopier er nådd. Eksporter og fjern en eldre kopi først.',
  notReady: 'Verkstedet er ikke klart',
  checkpointEditor: 'Koble til som redaktør for å lagre et sjekkpunkt.',
  checkpointName: 'Sjekkpunkt · {title}',
  freeWorkshop: 'Fritt verksted',
} satisfies LocalBackupText;
