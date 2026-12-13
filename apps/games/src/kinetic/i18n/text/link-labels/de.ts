import type en from './en.ts';

export default {
  missing: 'Fehlendes Teil',
  hoseOut: 'LUFT AUS-Schlauch zu {name}',
  hoseIn: 'LUFT EIN-Schlauch von {name}',
  wireTo: 'Kabel zu {name}',
  wireFrom: 'Kabel von {name}',
  hoistLeft: 'Linker Hebeanschluss zu {name}',
  hoistRight: 'Rechter Hebeanschluss zu {name}',
  weld: 'Starre Verbindung zu {name}',
  rack: 'Zahnstangenantrieb zu {name}',
  rope: 'Seil ({length} px) zu {name}',
  gear: 'Zahnrad zu {name}',
  belt: 'Riemen zu {name}',
  spring: 'Feder zu {name}',
  choose: 'Wähle eine Verbindung zum Entfernen.',
} satisfies typeof en;
