import type { PortReasonsText } from '../../../port-reasons-copy.ts';

export default {
  reconnect: 'Verbinde dich neu, bevor du Verbindungen änderst.',
  viewer: 'Zuschauer können Anschlüsse ansehen, aber keine Verbindungen ändern.',
  reset: 'Setze die Simulation zurück, bevor du Verbindungen änderst.',
  control: 'Warte, bis der Simulationsbefehl erledigt ist, bevor du Verbindungen änderst.',
  localSaving: 'Warte, bis das lokale Projekt gespeichert ist.',
  localRecover: 'Stelle das lokale Projekt wieder her oder öffne es neu, bevor du Verbindungen änderst.',
  protocol:
    'Das Bearbeitungsprotokoll des Raums ist nicht verfügbar. Verbinde dich neu, bevor du Verbindungen änderst.',
  storageError: 'Der lokale Bearbeitungsspeicher ist nicht verfügbar. Lade neu, bevor du Verbindungen änderst.',
  storageOpening: 'Der lokale Bearbeitungsspeicher wird geöffnet, bevor du Verbindungen ändern kannst.',
  pending: 'Warte auf die offene Änderung, bevor du Verbindungen änderst.',
  group: 'Wähle ein einzelnes Teil, um seine Anschlüsse und Verbindungen zu wählen.',
  channelMismatch: '{first} und {second} haben verschiedene Steckertypen. Wähle passende Anschlüsse.',
  sameDirection:
    'Diese Anschlüsse haben dieselbe Richtung. Verbinde einen Ausgang mit einem Eingang oder einen Anker mit einer beweglichen Last.',
  automaticPair: 'Dieses Paar nutzt {pair}. Wähle die angebotenen Anschlüsse oder ändere Teile oder Abstand.',
  hoistLoad: 'Ein Hebezeug braucht eine bewegliche Last. Wähle einen Ball, eine Kiste oder einen anderen losen Körper.',
  moveLoad: 'Bring die Last in Reichweite. {rule}',
  mountLoad:
    'Eine starre Halterung braucht eine bewegliche Last. Wähle einen losen Körper, keine weitere Halterung und kein festes Teil.',
  anchorLoad: 'Ein Seilanker braucht eine bewegliche Last. Wähle einen losen Körper, keinen weiteren Anker.',
  driveSpacing: 'Passe den Antriebsabstand an. {rule}',
  driveMatch:
    'Antriebsanschlüsse müssen zusammenpassen. Verbinde ein Zahnrad mit einem Zahnrad oder einer Zahnstange, eine Riemenscheibe mit einer Riemenscheibe.',
  airPorts: 'Wähle LUFT AUS und LUFT EIN und bring die Teile dann in Reichweite. {rule}',
  signalPorts:
    'Signalteile brauchen einen Signal-AUS und einen EIN-, SET- oder RESET-Eingang. Wähle ihre Signalanschlüsse und ein passendes Teil.',
  bothFixed: 'Beide Teile sind fest. Eine Feder braucht mindestens einen beweglichen Körper.',
  suspension:
    'Dieser Aufhängungsanschluss braucht eine bewegliche Last. Wähle einen losen Körper und seinen Federpunkt.',
  noPart: 'Wähle ein vorhandenes Teil und einen Anschluss, bevor du verbindest.',
  samePart: 'Wähle ein anderes Teil oder brich diese Verbindung ab.',
  linkLimit: 'Die Szene hat ihr Verbindungslimit erreicht. Entferne eine Verbindung, bevor du eine neue hinzufügst.',
  pairExists: 'Diese Teile sind schon verbunden. Wähle die Verbindung unten aus, um sie anzusehen oder zu entfernen.',
  allowance:
    'Das Missionskontingent für diesen Verbindungstyp ist aufgebraucht. Entferne eine Verbindung dieses Typs oder wähle einen anderen Aufbau.',
  reserved:
    'Eine bestehende Verbindung belegt diesen Endpunkt. Prüfe seine Verbindungen und gib ihn frei, bevor du es erneut versuchst.',
  full: '{port} ist voll. Entferne eine seiner Verbindungen oder wähle einen anderen Anschluss.',
  signalCycle:
    'Dieser Signalweg würde eine kombinatorische Schleife bilden. Unterbrich die Schleife oder nutze ein Taktregister.',
  driveCycle:
    'Dieser Antrieb würde eine blockierte Schleife schließen. Entferne eine Antriebsverbindung, bevor du diese Teile verbindest.',
  airCycle:
    'Dieser Luftschlauch würde einen Druckkreislauf bilden. Unterbrich den Rückweg oder wähle einen anderen Eingang.',
  cableTaken:
    'Diese Last hängt schon an einem Seil oder Hebezeug. Löse das aktuelle Seil, bevor du ein Hebezeug anbringst.',
} satisfies PortReasonsText;
