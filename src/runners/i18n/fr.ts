import type { RunnerLocale } from './types';

export default {
  "meta": "Configurer un runner CI Workbench Soft sur Windows ou macOS.",
  "member": "Réservé aux membres actifs de l’organisation Workbench Soft",
  "title": "Votre ordinateur. Au cœur des builds.",
  "intro": "Collez une commande, connectez-vous à GitHub et l’outil configure puis enregistre votre ordinateur.",
  "home": "Workbench Soft",
  "language": "Langue",
  "steps": [
    [
      "Collez la commande",
      "Utilisez un PC Windows ou Mac de confiance. L’outil télécharge les composants nécessaires."
    ],
    [
      "Connectez-vous",
      "GitHub vérifie votre adhésion et gère la double authentification ou le SSO."
    ],
    [
      "Attendez la confirmation",
      "L’outil vérifie que le runner est en ligne avant de terminer."
    ]
  ],
  "terminal": [
    "Ouvrir Terminal",
    "Ouvrir PowerShell"
  ],
  "hardware": [
    "macOS 13.5+ · Intel ou Apple Silicon · administrateur",
    "Windows 10/11 · Intel ou AMD x64"
  ],
  "copy": [
    "Copier la commande",
    "Copie en cours…",
    "Copié",
    "Commande copiée. Collez-la dans le terminal puis appuyez sur Entrée.",
    "Presse-papiers indisponible. La commande est sélectionnée : copiez-la au clavier."
  ],
  "source": "Voir le code de l’installateur",
  "health": [
    "Service d’inscription",
    "Vérifier à nouveau",
    "Vérification de disponibilité…",
    "Inscription disponible. Connectez-vous avec un compte Workbench Soft actif.",
    "Configuration du propriétaire en attente. Aucun outil ne sera téléchargé.",
    "Service inaccessible. Réessayez plus tard. L’installateur vérifie avant toute modification."
  ],
  "notesTitle": "Avant de commencer",
  "notes": [
    "Utilisez un ordinateur fiable avec 20 Gio libres sur Mac ou 35 Gio sur Windows. Le premier téléchargement pèse plusieurs gigaoctets. Une autorisation administrateur peut être nécessaire.",
    "L’outil installe Git, GitHub CLI, mise, Node.js, Python, Rust, Java, les outils de compilation et le SDK Android. Chaque runner exécute une tâche à la fois."
  ],
  "faq": [
    [
      "Quels ordinateurs sont compatibles ?",
      "Mac Intel ou Apple Silicon sous macOS 13.5+ et PC Windows 10/11 x64. Windows ARM n’est pas pris en charge. Les émulateurs Android nécessitent la virtualisation ; les tâches iOS exigent un Mac Xcode configuré à part."
    ],
    [
      "Faut-il un jeton d’inscription ?",
      "Non. GitHub vérifie l’adhésion active à Workbench Soft. Les mots de passe et codes de vérification restent chez GitHub."
    ],
    [
      "Que se passe-t-il ensuite ?",
      "Windows lance le runner au démarrage. Sur macOS, il fonctionne pendant votre session. Gardez l’ordinateur allumé, connecté et éveillé pendant les tâches."
    ],
    [
      "Puis-je relancer l’installation ?",
      "Oui. Les outils et l’inscription existants sont réutilisés. En cas d’erreur, le terminal indique la suite."
    ]
  ],
  "owner": [
    "Propriétaire : activer l’inscription une seule fois",
    "Le propriétaire doit configurer l’application GitHub d’inscription avant les membres. L’outil vérifie cela avant le téléchargement."
  ],
  "footer": [
    "Installateur et documentation",
    "Retour à Workbench Soft"
  ]
} satisfies RunnerLocale;
