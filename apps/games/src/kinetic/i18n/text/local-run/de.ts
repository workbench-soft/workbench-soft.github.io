import type en from './en.ts';

export default {
  slowRun:
    'Simulation pausiert, weil dieses Gerät nicht mitkam. Fortsetzen, um ab dem gespeicherten Takt weiterzumachen.',
  otherMission:
    'Dieses Projekt nutzt eine andere Mission oder Physikversion. Der Entwurf lässt sich sicher exportieren oder bearbeiten; wähle zum Starten eine aktuelle Mission.',
  fixedParts:
    'Dieser Entwurf passt nicht zu den festen Teilen, dem Inventar oder den Verbindungsregeln der Mission. Exportiere ihn oder wähle vor dem Start eine neue Mission.',
  incompatible: 'Der gespeicherte Lauf ist nicht kompatibel. Dein Bauplan ist unversehrt. Starte einen neuen Lauf.',
  restoredPaused: 'Lokaler Lauf pausiert am letzten Kontrollpunkt wiederhergestellt.',
  notRestored:
    'Der gespeicherte Lauf konnte nicht wiederhergestellt werden. Dein Bauplan ist unversehrt; dupliziere das Projekt, um neu zu beginnen.',
  reloadFirst: 'Lade das Projekt neu oder dupliziere es, bevor du einen weiteren Lauf speicherst.',
  otherTab:
    'Ein anderer Tab hat den Lauf dieses Projekts gespeichert. Lade neu, um den letzten Kontrollpunkt zu holen.',
  suspended: 'Simulation pausiert, weil dieser Tab angehalten wurde. Fortsetzen, wenn du bereit bist.',
  changed: 'Die Simulation hat sich geändert. Prüfe ihren aktuellen Zustand und versuche es erneut.',
  actionGone: 'Diese Simulationsaktion ist nicht mehr verfügbar.',
  resetFirst: 'Setze diesen Lauf zurück, bevor du erneut startest.',
  switchGone: 'Diese Schaltaktion ist nicht mehr verfügbar.',
  notSaved: 'Die Simulationsaktion konnte nicht gespeichert werden.',
  waitSaved: 'Warte, bis die gespeicherte Simulationsaktion fertig ist.',
} satisfies typeof en;
