import type { RunnerLocale } from './types';

export default {
  "meta": "Configura un runner CI de Workbench Soft en Windows o macOS.",
  "member": "Solo para miembros activos de la organización Workbench Soft",
  "title": "Tu ordenador. Parte de las compilaciones.",
  "intro": "Pega un comando e inicia sesión en GitHub. El instalador prepara y registra el ordenador.",
  "home": "Workbench Soft",
  "language": "Idioma",
  "steps": [
    [
      "Pega el comando",
      "Usa un ordenador Windows o Mac de confianza. El instalador descarga las herramientas."
    ],
    [
      "Inicia sesión",
      "GitHub comprueba tu pertenencia y gestiona la verificación de dos factores o SSO."
    ],
    [
      "Espera a que esté listo",
      "La instalación confirma que el runner esté conectado antes de finalizar."
    ]
  ],
  "terminal": [
    "Abre Terminal",
    "Abre PowerShell"
  ],
  "hardware": [
    "macOS 13.5+ · Intel o Apple Silicon · administrador",
    "Windows 10/11 · Intel o AMD x64"
  ],
  "copy": [
    "Copiar comando",
    "Copiando…",
    "Copiado",
    "Comando copiado. Pégalo en la terminal y pulsa Intro.",
    "Portapapeles no disponible. El comando está seleccionado; cópialo con el teclado."
  ],
  "source": "Ver código del instalador",
  "health": [
    "Servicio de registro",
    "Comprobar de nuevo",
    "Comprobando disponibilidad…",
    "Registro listo. Inicia sesión como miembro activo de Workbench Soft.",
    "El propietario debe configurar el servicio. No se descargarán herramientas.",
    "No se pudo conectar. Vuelve a intentarlo más tarde. El instalador comprueba antes de hacer cambios."
  ],
  "notesTitle": "Antes de empezar",
  "notes": [
    "Usa un ordenador de confianza con 20 GiB libres en Mac o 35 GiB en Windows. La primera instalación descarga varios gigabytes. Puede requerir permiso de administrador.",
    "Se instalan Git, GitHub CLI, mise, Node.js, Python, Rust, Java, herramientas de compilación y Android SDK. Cada runner ejecuta una tarea a la vez."
  ],
  "faq": [
    [
      "¿Qué ordenadores son compatibles?",
      "Mac Intel o Apple Silicon con macOS 13.5+ y Windows 10/11 x64. Windows ARM no es compatible. El emulador Android requiere virtualización; iOS necesita otro Mac configurado con Xcode."
    ],
    [
      "¿Necesito un token?",
      "No. GitHub comprueba la pertenencia activa a Workbench Soft. Las contraseñas y códigos de verificación permanecen en GitHub."
    ],
    [
      "¿Qué pasa después?",
      "Windows inicia el runner al arrancar. En macOS funciona mientras la sesión está abierta. Mantén el ordenador encendido, conectado y activo durante los trabajos."
    ],
    [
      "¿Puedo repetir la instalación?",
      "Sí. Reutiliza las herramientas y el registro existentes. Si falla una descarga o inicio de sesión, la terminal indica cómo seguir."
    ]
  ],
  "owner": [
    "Propietario: activar el registro una vez",
    "Antes de registrar ordenadores, el propietario debe configurar la aplicación de GitHub. El instalador lo comprueba antes de descargar."
  ],
  "footer": [
    "Instalador y documentación",
    "Volver a Workbench Soft"
  ]
} satisfies RunnerLocale;
