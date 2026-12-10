import type en from './en.ts';

export default {
  requestFailed: 'Profilanfrage fehlgeschlagen ({status}).',
  progressUnavailable: 'Profilfortschritt nicht verfügbar.',
  invalidProfile: 'Ungültige Profilantwort.',
  enterCode: 'Gib den vollständigen Übertragungscode ein.',
  invalidIdentity: 'Ungültige Profilkennung.',
  invalidDeletion: 'Ungültige Bestätigung der Profillöschung.',
  invalidTransfer: 'Ungültige Übertragungsantwort.',
  linkChanged: 'Werkstattverknüpfung oder Profilsitzung hat sich geändert. Aktualisiere und versuche es erneut.',
  unlinkUnavailable: 'Werkstatt kann gerade nicht getrennt werden ({status}).',
  invalidUnlink: 'Ungültige Antwort beim Trennen der Werkstatt.',
  invalidLink: 'Ungültige Antwort beim Verknüpfen der Werkstatt.',
  linkLimit: 'Limit für Werkstatt- oder Profilverknüpfungen erreicht. Bestehende Verknüpfungen bleiben erhalten.',
  alreadyLinked: 'Werkstatt bereits verknüpft oder Profilsitzung geändert. Aktualisiere und versuche es erneut.',
  linkUnavailable: 'Werkstatt kann gerade nicht verknüpft werden ({status}).',
} satisfies typeof en;
