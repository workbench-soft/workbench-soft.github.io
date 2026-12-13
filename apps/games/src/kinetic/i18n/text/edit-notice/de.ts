import type { EditNoticeText } from '../../../edit-notice-copy.ts';

export default {
  arrangement: 'Deine Anordnung wurde behalten. Prüfe die aktuelle Auswahl und wähle die Aktion erneut.',
  history:
    'Dein Rückgängig oder Wiederholen wurde behalten. Prüfe den Verlauf und wähle erneut Rückgängig oder Wiederholen.',
  groupAction: 'Die Gruppenaktion wurde behalten. Prüfe die aktuellen Teile, wähle die Gruppe und versuche es erneut.',
  groupEdit:
    'Deine Gruppenänderung wurde behalten. Prüfe die aktuellen Teile, wähle sie aus und wähle die Aktion erneut.',
  conflictOnly: 'Hier lassen sich nur Versionskonflikte wiederholen.',
  groupMove: 'Die Gruppenverschiebung wurde behalten. Prüfe die aktuellen Teile, wähle sie und verschiebe sie erneut.',
  manual: 'Lege diese Verbindung oder Löschung von Hand neu an.',
  noPartData: 'Die ursprünglichen Teiledaten sind nicht verfügbar.',
  exists: 'Dieses Teil gibt es schon.',
  partChanged: 'Das ursprüngliche Teil hat sich geändert oder fehlt. Prüfe und bearbeite es von Hand.',
  notAllowed: 'Diese Änderung ist in der aktuellen Mission nicht erlaubt.',
  placeLabel: '{part} bei {x}, {y} platzieren ({angle}°)',
  moveLabel: '{part} bei {x}, {y} verschieben oder drehen ({angle}°)',
  editingUnavailable: 'Bearbeiten ist nicht möglich.',
  identity: 'Der Entwurf gehört nicht zum aktuellen Raum.',
  confirm: '{label} in {mission}? Das sendet eine neue Änderung an alle im Raum.',
  retryCancelled: 'Wiederholen abgebrochen.',
  retryQueued:
    'Wiederholen eingereiht. Die Bestätigung siehst du im Speicherstatus. Der ursprüngliche Entwurf bleibt erhalten.',
  retryNotQueued: 'Wiederholen nicht eingereiht. Prüfe den Speicherstatus und versuche es erneut.',
  revision: 'Die Raumversion ließ sich nicht prüfen. Verbinde neu, bevor bearbeitet wird.',
  inviteCopied: 'Einladung kopiert. Alle mit dem Link können bearbeiten.',
  copyInvite: 'Einladungslink kopieren',
  allowances: 'Alle Verbindungskontingente sind aufgebraucht.',
  connectHint: 'Wähle ein Teil, starte seine Verbindung und wähle dann ein passendes Ziel.',
  rotationCancelled: 'Drehen abgebrochen.',
  rotationChanged: 'Drehen abgebrochen, weil sich Auswahl oder Werkstatt geändert haben.',
} satisfies EditNoticeText;
