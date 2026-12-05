import type { RunnerLocale } from './types';

export default {
  "meta": "Konfigurer en Workbench Soft CI-runner på Windows eller macOS.",
  "member": "Bare for aktive medlemmer av Workbench Soft-organisasjonen",
  "title": "Datamaskinen din. En del av byggingen.",
  "intro": "Lim inn én kommando og logg inn på GitHub. Installasjonen klargjør og registrerer datamaskinen.",
  "home": "Workbench Soft",
  "language": "Språk",
  "steps": [
    [
      "Lim inn kommandoen",
      "Bruk en pålitelig Windows- eller Mac-maskin. Installasjonen laster ned verktøyene."
    ],
    [
      "Logg inn og koble til",
      "GitHub kontrollerer medlemskapet og håndterer tofaktorautentisering eller SSO."
    ],
    [
      "Vent til den er klar",
      "Installasjonen sjekker at runneren er på nett før den avsluttes."
    ]
  ],
  "terminal": [
    "Åpne Terminal",
    "Åpne PowerShell"
  ],
  "hardware": [
    "macOS 13.5+ · Intel eller Apple Silicon · administrator",
    "Windows 10/11 · Intel eller AMD x64"
  ],
  "copy": [
    "Kopier kommando",
    "Kopierer…",
    "Kopiert",
    "Kopiert. Lim inn kommandoen i terminalen og trykk Enter.",
    "Utklippstavlen er utilgjengelig. Kommandoen er markert. Kopier den med tastaturet."
  ],
  "source": "Se kildekoden til installasjonsprogrammet",
  "health": [
    "Registreringstjeneste",
    "Sjekk på nytt",
    "Sjekker registrering…",
    "Registrering er klar. Logg inn med et aktivt Workbench Soft-medlemskap.",
    "Eierens oppsett gjenstår. Installasjonen stopper før nedlasting.",
    "Tjenesten kan ikke nås. Prøv igjen senere. Installasjonen sjekker før endringer gjøres."
  ],
  "notesTitle": "Før du begynner",
  "notes": [
    "Bruk en pålitelig datamaskin med minst 20 GiB ledig på Mac eller 35 GiB på Windows. Første oppsett laster ned flere gigabyte. Du kan bli bedt om administratorgodkjenning.",
    "Installasjonen setter opp Git, GitHub CLI, mise, Node.js, Python, Rust, Java, byggverktøy og Android SDK. Hver runner behandler én jobb om gangen."
  ],
  "faq": [
    [
      "Hvilke datamaskiner støttes?",
      "Intel- og Apple Silicon-Mac med macOS 13.5+ og Windows 10/11 x64. Windows ARM støttes ikke. Android-emulatorer krever virtualisering; iOS-jobber krever en egen Xcode-konfigurert Mac."
    ],
    [
      "Trenger jeg et registreringstoken?",
      "Nei. GitHub bekrefter aktivt medlemskap i Workbench Soft. Passord og tofaktorkoder blir hos GitHub."
    ],
    [
      "Hva skjer etter oppsett?",
      "Windows starter runneren ved oppstart. På macOS kjører den mens brukeren er pålogget. Hold datamaskinen på, tilkoblet og våken under jobbene."
    ],
    [
      "Kan jeg kjøre oppsett igjen?",
      "Ja. Eksisterende verktøy og registrering brukes om igjen. Ved feil viser terminalen neste steg."
    ]
  ],
  "owner": [
    "Organisasjonseier: aktiver registrering én gang",
    "Eieren må sette opp GitHub-appen før medlemmer kan registrere datamaskiner. Installasjonen sjekker dette før nedlasting."
  ],
  "footer": [
    "Installasjon og dokumentasjon",
    "Tilbake til Workbench Soft"
  ]
} satisfies RunnerLocale;
