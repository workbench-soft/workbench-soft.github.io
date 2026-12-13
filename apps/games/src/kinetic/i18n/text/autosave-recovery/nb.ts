import type en from './en.ts';

export default {
  summary: 'Automatisk lokal gjenoppretting',
  intro: 'Siste bekreftede design fra det offentlige verkstedet på denne enheten. Overskriver aldri rommet på nett.',
  revision: 'Revisjon {rev}',
  parts: { one: '{n} del', few: '{n} deler', many: '{n} deler', other: '{n} deler' },
  failed: 'Gjenopprettingen mislyktes.',
  export: 'Eksporter autolagring',
  keep: 'Behold som navngitt sikkerhetskopi',
  kept: 'Navngitt sikkerhetskopi lagret.',
  confirmFork: 'Gjenopprette dette designet i et nytt privat verksted?',
  created: 'Verksted opprettet.',
  fork: 'Gjenopprett i nytt verksted',
} satisfies typeof en;
