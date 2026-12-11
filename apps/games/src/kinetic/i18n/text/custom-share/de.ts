import type en from './en.ts';

export default {
  manage: 'Missionsfreigabe verwalten',
  note: 'Links geben sieben Tage lang Zugriff auf genau diese Revision. Die Referenzlösung bleibt privat.',
  legend: 'Geprüfte Revision teilen',
  revision: 'Zu teilende Revision',
  mode: 'Zugriffsart',
  options: {
    player: 'Spieler: lokal bauen und testen',
    viewer: 'Betrachter: nur ansehen',
    editor: 'Editor: privaten Remix erstellen',
  },
  modes: { player: 'Spieler', viewer: 'Betrachter', editor: 'Editor' },
  generate: 'Link für {mode} erstellen oder ersetzen',
  revoke: 'Link für {mode} widerrufen',
  copy: 'Diesen Link für {mode} kopieren',
  expires: 'Gültig bis {time}.',
  keep: 'Bewahre diesen Link sicher auf. Der Server speichert ihn nicht im Klartext.',
  generating: 'Link für {mode} wird erstellt…',
  revoking: 'Zugriff wird widerrufen…',
  ready: 'Link bereit. Frühere Links für diese Revision und Zugriffsart gelten nicht mehr.',
  revoked: 'Link widerrufen. Bereits geladene Kopien bleiben erhalten.',
  editorRegion: 'Editor für geteilte Mission',
  editorIntro:
    'Editor-Zugriff · Erstelle aus deiner Konstruktion deinen eigenen privaten Entwurf. Die Originalmission bleibt unverändert.',
} satisfies typeof en;
