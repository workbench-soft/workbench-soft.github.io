import type { TutorialCopy } from '../../../tutorial-copy.ts';

const steps: TutorialCopy['steps'] = {
  inventory: {
    title: 'Finn din første del',
    body: 'I Parts velger du «Plattform». Kortet viser størrelse, formål og lager.',
    tip: 'Tastatur: Gå til «Plattform» med Tab og trykk Enter. Lageret i sandkassen er ikke en oppdragsgrense.',
  },
  platform: {
    title: 'Plasser en plattform',
    body: 'Klikk eller trykk på arbeidsbenken for å plassere «Plattform».',
    tip: 'Tastatur: Sett fokus på «Plasser valgt type i midten» og trykk Enter.',
  },
  ball: {
    title: 'Legg til en kule',
    body: 'Velg «Messingkule» og plasser den over plattformen.',
    tip: 'Tastatur: Plasser den i midten. I neste oppgave flytter du plattformen under den.',
  },
  move: {
    title: 'Flytt plattformen',
    body: 'Velg «Plattform» i «Velg en plassert del». Flytt den under kulen.',
    tip: 'Tastatur: Trykk «Flytt ned» åtte ganger, eller legg 80 til «Y (px)» og velg «Bruk posisjon».',
  },
  rotate: {
    title: 'Gi den en helling',
    body: 'La «Plattform» være valgt og velg «Roter mot høyre» for 15° helling.',
    tip: '«Roter mot venstre» virker også. Feltet «Rotasjon (grader)» tar også en nøyaktig vinkel.',
  },
  run: {
    title: 'Kjør maskinen din',
    body: 'Velg «Start maskinen» og se hvordan kulen beveger seg.',
    tip: 'Simuleringen bruker det lagrede designet ditt. Posisjonene i bevegelse erstatter det ikke.',
  },
  pause: {
    title: 'Sett på pause og se',
    body: 'Velg «Sett simuleringen på pause» for å fryse kjøringen.',
    tip: 'Er pause utilgjengelig, velger du «Start maskinen» først. «Fortsett» fortsetter samme kjøring.',
  },
  reset: {
    title: 'Tilbake til designet',
    body: 'Velg «Tilbakestill simuleringen» for å redigere igjen.',
    tip: 'Hoppet du over kjøringen, velger du «Start maskinen» og så «Tilbakestill simuleringen». Designet ditt er urørt.',
  },
  connect: {
    title: 'Koble til startmotoren',
    body: 'Etter «Tilbakestill simuleringen» velger du «Manuell bryter» i «Velg en plassert del» og så «Koble valgt del».',
    tip: 'Velg deretter «Brytestyrt motorhjul» og «Koble til første del». Ledningen fører signalet fra bryteren.',
  },
  debug: {
    title: 'Finn signalet som mangler',
    body: 'Velg «Manuell bryter». Sett «Startstilling for bryteren» til PÅ, velg «Bruk innstillingen» og så «Start maskinen».',
    tip: 'Motoren trenger både en ledning og et PÅ-signal. Oppgaven bekreftes når signalet når fram.',
  },
  invite: {
    title: 'Forbered en invitasjon',
    body: 'Åpne «Administrer invitasjoner» og velg «Opprett invitasjon» i «Invitasjoner og tilgang».',
    tip: 'Lenken sendes ikke når du lager den. Velg «Redaktør» eller «Leser»; kopiering og deling er opp til deg.',
  },
};
export default steps;
