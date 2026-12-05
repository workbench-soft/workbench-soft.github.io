import type { RunnerLocale } from './types';

export default {
  "meta": "Einen Workbench Soft CI-Runner unter Windows oder macOS einrichten.",
  "member": "Nur für aktive Mitglieder der Workbench Soft-Organisation",
  "title": "Dein Computer. Teil des Builds.",
  "intro": "Einen Befehl einfügen und bei GitHub anmelden. Das Setup bereitet deinen Computer vor und registriert ihn.",
  "home": "Workbench Soft",
  "language": "Sprache",
  "steps": [
    [
      "Befehl einfügen",
      "Verwende einen vertrauenswürdigen Windows-PC oder Mac. Das Setup lädt die Werkzeuge herunter."
    ],
    [
      "Anmelden und verbinden",
      "GitHub prüft die Mitgliedschaft und übernimmt Zwei-Faktor- oder SSO-Anmeldung."
    ],
    [
      "Auf Bereit warten",
      "Das Setup bestätigt, dass der Runner online ist."
    ]
  ],
  "terminal": [
    "Terminal öffnen",
    "PowerShell öffnen"
  ],
  "hardware": [
    "macOS 13.5+ · Intel oder Apple Silicon · Administratorrechte",
    "Windows 10/11 · Intel oder AMD x64"
  ],
  "copy": [
    "Befehl kopieren",
    "Wird kopiert…",
    "Kopiert",
    "Kopiert. Füge den Befehl im Terminal ein und drücke Enter.",
    "Zwischenablage nicht verfügbar. Der Befehl ist markiert; kopiere ihn mit der Tastatur."
  ],
  "source": "Quellcode des Installers",
  "health": [
    "Registrierungsdienst",
    "Erneut prüfen",
    "Registrierung wird geprüft…",
    "Registrierung bereit. Melde dich mit einem aktiven Workbench Soft-Konto an.",
    "Einrichtung durch den Inhaber steht aus. Das Setup stoppt vor dem Download.",
    "Dienst nicht erreichbar. Bitte später erneut prüfen. Der Installer prüft vor jeder Änderung."
  ],
  "notesTitle": "Vor dem Start",
  "notes": [
    "Verwende einen vertrauenswürdigen Computer mit 20 GiB freiem Platz auf dem Mac oder 35 GiB unter Windows. Der erste Download umfasst mehrere Gigabyte. Administratorrechte können nötig sein.",
    "Das Setup installiert Git, GitHub CLI, mise, Node.js, Python, Rust, Java, Build-Werkzeuge und Android SDK. Jeder Runner verarbeitet einen Job gleichzeitig."
  ],
  "faq": [
    [
      "Welche Computer werden unterstützt?",
      "Macs mit Intel oder Apple Silicon ab macOS 13.5 sowie Windows 10/11 x64. Windows ARM wird nicht unterstützt. Android-Emulatoren brauchen Virtualisierung; iOS-Jobs einen separat eingerichteten Xcode-Mac."
    ],
    [
      "Brauche ich ein Token?",
      "Nein. GitHub prüft die aktive Mitgliedschaft bei Workbench Soft. Passwörter und Zwei-Faktor-Codes bleiben bei GitHub."
    ],
    [
      "Was passiert nach der Einrichtung?",
      "Windows startet den Runner beim Booten. Auf macOS läuft er während der Anmeldung. Während Jobs muss der Computer eingeschaltet, verbunden und wach bleiben."
    ],
    [
      "Kann ich das Setup wiederholen?",
      "Ja. Vorhandene Werkzeuge und die Registrierung werden wiederverwendet. Bei Fehlern zeigt das Terminal die nächsten Schritte."
    ]
  ],
  "owner": [
    "Organisationsinhaber: Registrierung einmalig aktivieren",
    "Der Inhaber muss zuerst die GitHub-App zur Runner-Registrierung einrichten. Das Setup prüft dies vor dem Download."
  ],
  "footer": [
    "Installer und Dokumentation",
    "Zurück zu Workbench Soft"
  ]
} satisfies RunnerLocale;
