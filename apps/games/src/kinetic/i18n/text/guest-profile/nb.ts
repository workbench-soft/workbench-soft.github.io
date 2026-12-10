import type en from './en.ts';

export default {
  requestFailed: 'Profilforespørselen mislyktes ({status}).',
  progressUnavailable: 'Profilfremdriften er utilgjengelig.',
  invalidProfile: 'Ugyldig profilsvar.',
  enterCode: 'Skriv inn hele overføringskoden.',
  invalidIdentity: 'Ugyldig profilidentitet.',
  invalidDeletion: 'Ugyldig bekreftelse på sletting av profilen.',
  invalidTransfer: 'Ugyldig overføringssvar.',
  linkChanged: 'Verkstedkoblingen eller profiløkten endret seg. Oppdater og prøv igjen.',
  unlinkUnavailable: 'Kan ikke koble fra verkstedet nå ({status}).',
  invalidUnlink: 'Ugyldig svar ved frakobling av verkstedet.',
  invalidLink: 'Ugyldig svar ved kobling av verkstedet.',
  linkLimit: 'Grensen for verksted- eller profilkoblinger er nådd. Eksisterende koblinger er fortsatt tilgjengelige.',
  alreadyLinked: 'Verkstedet er allerede koblet, eller profiløkten endret seg. Oppdater og prøv igjen.',
  linkUnavailable: 'Kan ikke koble verkstedet nå ({status}).',
} satisfies typeof en;
