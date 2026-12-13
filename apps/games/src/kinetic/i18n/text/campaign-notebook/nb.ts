import type { CampaignNotebookText } from '../../../campaign-notebook-copy.ts';

export default {
  loading: 'Laster fremgang på denne enheten…',
  partial: 'Noe av den lagrede fremgangen er utilgjengelig. Åpne kampanjen på nytt for å prøve igjen.',
  stored: 'Fremgangen lagres på denne enheten. Delte seire registreres av serveren.',
  hintUnavailable: 'Byggehint er utilgjengelig.',
  hintInvalid: 'Ugyldig svar med byggehint.',
  hintNotSaved: 'Hint vist. Kunne ikke lagre hintloggen på denne enheten.',
  hintFailed: 'Kunne ikke laste byggehintet. Prøv igjen.',
  invalidIdentity: 'Ugyldig oppdragsidentitet',
  invalidRecord: 'Ugyldig oppføring i kampanjeboka',
  mismatchedBest: 'Beste kampanjeresultat stemmer ikke',
  mismatchedVersions: 'Kampanjeversjonene stemmer ikke',
  invalidResult: 'Ugyldig kampanjeresultat',
  invalidInventory: 'Ugyldig delebeholdning i kampanjeresultatet',
  inventoryCount: 'Delebeholdningen i kampanjeresultatet stemmer ikke med antall deler',
  invalidRun: 'Ugyldig observert kjøring',
  invalidHintStage: 'Ugyldig hinttrinn',
} satisfies CampaignNotebookText;
