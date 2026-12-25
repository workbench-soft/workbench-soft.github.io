import type { FaultCopy } from './fault-en';

export const de: FaultCopy = {
  connection: 'Der Dienst ist nicht erreichbar. Exportieren Sie eine Projektkopie, um Ihre Arbeit zu behalten.',
  storage:
    'Der lokale Speicher für gemeinsame Projekte ist nicht verfügbar. Exportieren Sie vor dem Verlassen eine Kopie.',
  access:
    'Ihr Bearbeitungsrecht hat sich geändert. Exportieren Sie eine Kopie, um unbestätigte Änderungen zu behalten.',
  conflict:
    'Das gemeinsame Dokument hat sich so geändert, dass der Editor es nicht übernehmen kann. Die Bearbeitung ist angehalten. Exportieren Sie eine Kopie.',
  projection:
    'Gemeinsame Änderungen konnten nicht angezeigt werden. Die Bearbeitung ist angehalten. Exportieren Sie vor dem Verlassen eine Kopie.',
  commit:
    'Eine Änderung konnte nicht geteilt werden. Die Bearbeitung ist angehalten. Exportieren Sie vor dem Verlassen eine Kopie.',
  rejectedDraft:
    'Der Server hat eine Änderung nach einer anderen Bearbeitung abgelehnt. Ihr Entwurf ist lokal gespeichert. Verlassen Sie das Projekt und öffnen Sie seine Kopie in den gespeicherten Projekten, um sie zu exportieren oder zu verwerfen. Hier sehen Sie das aktuelle Bild vom Server.',
  rejectedCopy:
    'Diese schreibgeschützte Kopie enthält die abgelehnte Änderung. Exportieren Sie sie vor dem Verwerfen. Das Bild auf dem Server ist unverändert.',
  paused: 'Die gemeinsame Bearbeitung ist angehalten. Exportieren Sie Ihre Arbeit oder treten Sie neu bei.',
  wait: 'Warten Sie, bis die gemeinsamen Änderungen gespeichert sind.',
  viewOnly: 'Gemeinsames Projekt, nur ansehen.',
  unlockDelete: 'Entsperren Sie die Ebene, bevor Sie sie löschen.',
  unlockChange: 'Entsperren Sie die Ebene, bevor Sie sie ändern.',
  finishFirst: 'Beenden Sie die aktuelle Bearbeitung, bevor Sie gemeinsame Ebenen ändern.',
  tooMany:
    'Das gemeinsame Projekt enthält zu viele gelöschte Ebenen. Speichern Sie einen Sicherungspunkt und versuchen Sie es erneut.',
  rejectedFirst: 'Exportieren oder verwerfen Sie zuerst die abgelehnte Änderung in den gespeicherten Projekten.',
  toolOff: 'Dieses Werkzeug ist in diesem Raum oder bei dieser Verbindung nicht verfügbar.',
  notYet: 'Diese Aktion ist in diesem gemeinsamen Projekt noch nicht verfügbar.',
  readOnly: 'Diese Kopie des gemeinsamen Projekts ist schreibgeschützt.',
  lastLayer: 'Die letzte gemeinsame Ebene lässt sich nicht entfernen.',
  broken: 'Die gemeinsame Änderung wurde nicht übernommen. Versuchen Sie es erneut.',
  saveFirst: 'Speichern Sie Ihr lokales Projekt vor dem Beitritt. Seine Sicherung konnte nicht gespeichert werden.',
  exportFailed: 'Das gemeinsame Projekt konnte nicht exportiert werden.',
};
