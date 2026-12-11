import type en from './en.ts';

export default {
  noSignal: 'Kein digitales Signal.',
  changed: 'Die Simulation hat sich geändert. Nimm den aktuellen Lauf erneut auf.',
  partGone: 'Dieses Teil ist nicht mehr verfügbar. Wähle ein anderes Teil.',
  interrupted: 'Verbindung unterbrochen. Verbinde dich neu, um die Untersuchung fortzusetzen.',
  off: 'Aus. Einschalten, um die echte Physik zu untersuchen, ohne deine Maschine zu ändern.',
  reconnect: 'Verbinde dich neu, um die Live-Untersuchung fortzusetzen.',
  unsupported: 'Live-Untersuchung ist in diesem Raum nicht verfügbar. Verbinde dich neu, um es zu prüfen.',
  select: 'Wähle ein Teil, um Bewegung, Kontakte und Signal zu untersuchen.',
  hidden: 'Die Untersuchung pausiert, solange diese Seite verborgen ist.',
  active: 'Live-Untersuchung aktiv. Messwerte werden bis zu viermal pro Sekunde aktualisiert.',
  waiting: 'Warte auf den aktuellen Simulationszustand des gewählten Teils…',
  removed: 'Entferntes Teil',
} satisfies typeof en;
