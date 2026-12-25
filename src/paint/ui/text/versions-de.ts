import type { VersionsCopy } from './versions-en';

export const de: VersionsCopy = {
  current: 'Aktuelle Version {0}.',
  help: 'Der Server muss alle Änderungen bestätigen, bevor Sie sichern oder wiederherstellen. Nur die vorige Version bleibt auf dem Server; exportieren Sie für eine dauerhafte Kopie.',
  openHelp:
    'Eine vorige Version öffnet sich als schreibgeschützte Kopie zum Export, das laufende Projekt wird verlassen. Das aktuelle Bild öffnen Sie danach aus den gespeicherten Projekten.',
  checkpoint: 'Sicherungspunkt speichern',
  checkpointConfirm: 'Speichern und Verlauf zurücksetzen',
  checkpointHelp:
    'Ein Sicherungspunkt behält Pixel und Objekte und beginnt eine neue gemeinsame Version. Der gemeinsame Verlauf wird geleert, andere müssen das Projekt neu öffnen.',
  refresh: 'Vorige Version aktualisieren',
  loading: 'Vorige Version wird geladen…',
  none: 'Auf dem Server gibt es keine vorige Version.',
  beforeResize: 'Version {0}: vor der Größenänderung',
  beforeCheckpoint: 'Version {0}: vor dem Sicherungspunkt',
  beforeRestore: 'Version {0}: vor der Wiederherstellung',
  version: 'Version {0}',
  size: '{0} × {1} Pixel. Ebenen: {2}.',
  expires: 'Kopie auf dem Server bis {0}.',
  open: 'Vorige Version zum Export öffnen',
  restore: 'Diese Version wiederherstellen',
  restoreConfirm: 'Gemeinsames Bild ersetzen',
  restoreHelp:
    'Das ersetzt das aktuelle gemeinsame Bild und leert den gemeinsamen Verlauf. Andere müssen die neue Version öffnen. Exportieren Sie zuerst offene Änderungen.',
  delete: 'Kopie auf dem Server löschen',
  deleteConfirm: 'Kopie endgültig löschen',
  deleteHelp:
    'Diese vorige Version wird endgültig vom Dienst gelöscht. Exportieren Sie sie zuerst. Das aktuelle Bild und lokale Kopien bleiben.',
  draftView: 'Ersatzentwurf · nur ansehen',
  versionView: 'Version {0} · nur ansehen',
  draftHelp:
    'Das ist der lokal gespeicherte Ersatz, auf dem Server liegt ein anderes Bild. Zeichnen und Ändern sind aus.',
  versionHelp: 'Diese frühere Kopie gibt es nur in dieser Ansicht. Zeichnen und Ändern sind aus.',
  draftKeep:
    'Exportieren Sie diese Kopie, um sie zu behalten. Gleichen Sie die Anfrage danach in den gespeicherten Projekten ab.',
  versionKeep:
    'Exportieren Sie diese Kopie, um sie zu behalten. Öffnen Sie danach das aktuelle Bild aus den gespeicherten Projekten.',
  draftResize: 'Ein fertiger Ersatz nach der Größenänderung ist getrennt vom Original gespeichert.',
  draftCheckpoint: 'Ein fertiger Ersatz nach dem Sicherungspunkt ist getrennt vom Original gespeichert.',
  draftRestore: 'Ein fertiger Ersatz nach der Wiederherstellung ist getrennt vom Original gespeichert.',
  acknowledged: 'Der Dienst hat den Ersatz angenommen. Verbinden Sie sich, um die neue Version zu öffnen.',
  rejected:
    'Der Dienst hat die Anfrage nicht angenommen. Exportieren Sie den Entwurf vor dem Verwerfen. Danach können Sie sich mit dem aktuellen Projekt verbinden.',
  unconfirmed:
    'Das Ergebnis des Dienstes ist unbestätigt. Exportieren Sie den Entwurf oder gleichen Sie die Anfrage ab, bevor Sie ihn entfernen.',
  blocked: 'Dieser Entwurf kann nicht gesendet werden. Exportieren Sie ihn vor dem Verwerfen.',
  openDraft: 'Ersatzentwurf zum Export öffnen',
  retry: 'Gespeicherten Ersatz erneut senden',
  retryConfirm: 'Gespeicherten Ersatz senden',
  retryHelp:
    'Genau dieser Ersatz wird erneut gesendet. War er schon angenommen, liefert der Dienst das Ergebnis. Sonst ersetzt er das gemeinsame Bild und leert den Verlauf, aber nur wenn die Ausgangsversion noch aktuell ist.',
  discard: 'Ersatzentwurf verwerfen',
  discardConfirm: 'Nur diesen Entwurf löschen',
  discardRejected:
    'Nur die abgelehnte Anfrage wird gelöscht. Exportieren Sie bei Bedarf beide Kopien. Die Kopie vom Server bleibt; verbinden Sie sich für das aktuelle Bild.',
  discardHelp:
    'Der Ersatzentwurf wird von diesem Gerät gelöscht. Exportieren Sie ihn zuerst. Das Originalbild und seine offenen Änderungen bleiben.',
  savedHelp:
    'Eine Kopie öffnet sich schreibgeschützt und sendet kein Bild an den Dienst. Beim Verbinden wird der Zugriff geprüft und offene Änderungen können gesendet werden.',
  refreshSaved: 'Gespeicherte Projekte aktualisieren',
  loadingSaved: 'Projekte werden geladen…',
  noSaved: 'Auf diesem Gerät sind keine gemeinsamen Projekte gespeichert.',
  access: 'Der Zugriff hat sich geändert. Öffnen Sie eine Kopie, um Ihr Bild zu sichern, bevor Sie woanders beitreten.',
  commit: 'Der Dienst hat einige Änderungen abgelehnt. Öffnen Sie eine Kopie, um sie zu sichern.',
  network: 'Der Dienst war nicht erreichbar. Verbinden Sie sich neu oder öffnen Sie die Kopie.',
  storage: 'Der lokale Speicher meldet ein Problem. Exportieren Sie eine Kopie des verfügbaren Bildes.',
  generation:
    'Das gemeinsame Projekt hat nach einer Größenänderung oder Wiederherstellung eine neuere Version. Diese Kopie und ihre offenen Änderungen bleiben getrennt für den Export.',
  savedVersion: 'Gespeicherte Version {0}, aktuelle Version {1}.',
  openOriginal: 'Originalkopie zum Export öffnen',
  openCached: 'Kopie zum Export öffnen',
  retryChanges: 'Verbinden und Änderungen erneut senden',
  reconnect: 'Mit dem Projekt verbinden',
  openCurrent: 'Aktuelles gemeinsames Projekt öffnen',
  openCurrentConfirm: 'Aktuelle Version öffnen',
  openCurrentHelp:
    'Das neueste Bild vom Server öffnet sich in einer eigenen Sitzung. Diese Kopie, offene Änderungen und ein Ersatzentwurf bleiben für den Export. Diese Änderungen werden nicht gesendet.',
  forget: 'Projekt auf diesem Gerät vergessen',
  forgetConfirm: 'Kopie und offene Änderungen löschen',
  forgetHelp:
    'Kopie, offene Änderungen und ein Ersatzentwurf werden von diesem Gerät gelöscht. Exportieren Sie zuerst Kopien. Das Projekt auf dem Server bleibt unverändert.',
};
