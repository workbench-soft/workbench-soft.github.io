import type en from './en.ts';

export default {
  manage: 'Administrer deling av oppdraget',
  note: 'Lenker gir tilgang til akkurat denne revisjonen i sju dager. Referanseløsningen forblir privat.',
  legend: 'Del en verifisert revisjon',
  revision: 'Revisjon som skal deles',
  mode: 'Tilgangsmodus',
  options: {
    player: 'Spiller: bygg og test lokalt',
    viewer: 'Seer: bare se',
    editor: 'Redaktør: lag en privat remiks',
  },
  modes: { player: 'spiller', viewer: 'seer', editor: 'redaktør' },
  generate: 'Lag eller erstatt lenke for {mode}',
  revoke: 'Trekk tilbake lenke for {mode}',
  copy: 'Kopier denne lenken for {mode}',
  expires: 'Utløper {time}.',
  keep: 'Ta vare på lenken et trygt sted. Serveren lagrer den ikke i klartekst.',
  generating: 'Lager lenke for {mode}…',
  revoking: 'Trekker tilbake tilgang…',
  ready: 'Lenken er klar. Tidligere lenker for denne revisjonen og modusen virker ikke lenger.',
  revoked: 'Lenken er trukket tilbake. Kopier som allerede er lastet ned, finnes fortsatt.',
  editorRegion: 'Redigering av delt oppdrag',
  editorIntro:
    'Redaktørtilgang · Lag ditt eget private utkast fra konstruksjonen din. Det opprinnelige oppdraget kan ikke endres.',
} satisfies typeof en;
