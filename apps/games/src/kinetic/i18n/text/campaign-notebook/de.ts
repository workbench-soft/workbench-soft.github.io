import type { CampaignNotebookText } from '../../../campaign-notebook-copy.ts';

export default {
  loading: 'Fortschritt auf diesem Gerät wird geladen…',
  partial:
    'Ein Teil des gespeicherten Fortschritts ist nicht verfügbar. Öffne die Kampagne erneut, um es noch mal zu versuchen.',
  stored: 'Der Fortschritt wird auf diesem Gerät gespeichert. Gemeinsame Siege erfasst der Server.',
  hintUnavailable: 'Bauhinweis nicht verfügbar.',
  hintInvalid: 'Ungültige Antwort mit Bauhinweis.',
  hintNotSaved: 'Hinweis angezeigt. Der Hinweisverlauf ließ sich auf diesem Gerät nicht speichern.',
  hintFailed: 'Bauhinweis konnte nicht geladen werden. Bitte versuch es erneut.',
  invalidIdentity: 'Ungültige Missionskennung',
  invalidRecord: 'Ungültiger Eintrag im Kampagnenbuch',
  mismatchedBest: 'Bestes Kampagnenergebnis passt nicht',
  mismatchedVersions: 'Kampagnenversionen passen nicht zusammen',
  invalidResult: 'Ungültiges Kampagnenergebnis',
  invalidInventory: 'Ungültiger Teilebestand im Kampagnenergebnis',
  inventoryCount: 'Teilebestand im Kampagnenergebnis passt nicht zur Teileanzahl',
  invalidRun: 'Ungültiger beobachteter Lauf',
  invalidHintStage: 'Ungültige Hinweisstufe',
} satisfies CampaignNotebookText;
