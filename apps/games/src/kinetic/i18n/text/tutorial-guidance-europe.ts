import type { GuidanceText } from '../../tutorial-guidance-copy.ts';

/** Russian, German, French, Spanish and Norwegian text for `tutorial-guidance-copy.ts`. */
export const guidanceEurope: Record<'ru' | 'de' | 'fr' | 'es' | 'nb', GuidanceText> = {
  ru: {
    pauseBeforeLeaving: 'Перед возвращением или перезапуском нажмите «Пауза симуляции».',
    runFirst: 'Сначала нажмите «Запустить механизм», затем продолжите задание.',
    resetFirst: 'Нажмите «Сбросить симуляцию», чтобы вернуться к редактированию, затем продолжите задание.',
    missingStarter: 'Учебный выключатель или мотор удалён. Начните заново в новой учебной мастерской.',
    missingPlatform: 'Сначала поставьте платформу, затем выберите её в «Выбрать поставленную деталь».',
    choosePlatform: 'Перед размещением выберите «Платформа» в библиотеке Parts.',
    wireFirst:
      'Сначала соедините «Ручной выключатель» и «Колесо с мотором и выключателем»: выберите каждую деталь и нажмите «Соединить выбранную деталь».',
    storageError: 'Браузер не сохранил путь обратно. Освободите место или разрешите хранение данных сайта и повторите.',
    savedAction: 'Действие подтверждено',
    lessonReady: 'Выполните задание и после подтверждения нажмите «Далее».',
    illustration: 'Интерактивная иллюстрация; в учебной мастерской работает настоящая физическая симуляция.',
  },
  de: {
    pauseBeforeLeaving: 'Wähle „Simulation pausieren“, bevor du zurückkehrst oder neu startest.',
    runFirst: 'Wähle zuerst „Maschine starten“ und mach dann mit dieser Aufgabe weiter.',
    resetFirst: 'Wähle „Simulation zurücksetzen“, um wieder zu bearbeiten, und mach dann mit dieser Aufgabe weiter.',
    missingStarter: 'Startschalter oder Motor fehlt. Starte neu, um eine frische Übungswerkstatt zu öffnen.',
    missingPlatform: 'Platziere zuerst eine Plattform und wähle sie dann unter „Platziertes Teil wählen“.',
    choosePlatform: 'Wähle die „Plattform“ in der Parts-Bibliothek, bevor du sie platzierst.',
    wireFirst:
      'Verbinde zuerst den „Handschalter“ mit dem „Schaltbaren Motor-Rad“. Wähle jedes Teil und nutze „Gewähltes Teil verbinden“.',
    storageError:
      'Der Browser konnte den Rückweg nicht speichern. Gib Speicher frei oder erlaube Websitedaten und versuche es erneut.',
    savedAction: 'Aktion bestätigt',
    lessonReady: 'Folge der Aufgabe und wähle nach der Bestätigung „Weiter“.',
    illustration: 'Interaktive Illustration; die Übung nutzt echte Physik.',
  },
  fr: {
    pauseBeforeLeaving: 'Choisis « Mettre en pause » avant de revenir ou de recommencer.',
    runFirst: 'Choisis d’abord « Lancer la machine », puis continue cette tâche.',
    resetFirst: 'Choisis « Réinitialiser la simulation » pour revenir à l’édition, puis continue cette tâche.',
    missingStarter:
      'L’interrupteur ou le moteur de départ manque. Recommence pour ouvrir un nouvel atelier d’entraînement.',
    missingPlatform: 'Place d’abord une plateforme, puis sélectionne-la dans « Choisir une pièce placée ».',
    choosePlatform: 'Choisis « Plateforme » dans la bibliothèque Parts avant de la placer.',
    wireFirst:
      'Relie d’abord « Interrupteur manuel » à « Roue motorisée commutée ». Sélectionne chaque pièce et utilise « Relier la pièce choisie ».',
    storageError:
      'Le navigateur n’a pas pu enregistrer le chemin de retour. Libère de l’espace ou autorise le stockage du site, puis réessaie.',
    savedAction: 'Action confirmée',
    lessonReady: 'Suis la tâche, puis choisis « Suivant » après la confirmation.',
    illustration: 'Illustration interactive ; l’entraînement utilise une vraie physique.',
  },
  es: {
    pauseBeforeLeaving: 'Elige «Pausar simulación» antes de volver o reiniciar.',
    runFirst: 'Elige primero «Iniciar máquina» y luego sigue con esta tarea.',
    resetFirst: 'Elige «Restablecer simulación» para volver a editar y luego sigue con esta tarea.',
    missingStarter: 'Falta el interruptor o el motor de arranque. Reinicia para abrir un taller de práctica nuevo.',
    missingPlatform: 'Coloca primero una plataforma y luego selecciónala en «Elegir una pieza colocada».',
    choosePlatform: 'Elige «Plataforma» en la biblioteca Parts antes de colocarla.',
    wireFirst:
      'Conecta primero «Interruptor manual» con «Rueda motorizada con interruptor». Selecciona cada pieza y usa «Conectar pieza elegida».',
    storageError:
      'El navegador no pudo guardar la ruta de vuelta. Libera espacio o permite el almacenamiento del sitio e inténtalo de nuevo.',
    savedAction: 'Acción confirmada',
    lessonReady: 'Sigue la tarea y elige «Siguiente» tras la confirmación.',
    illustration: 'Ilustración interactiva; la práctica usa física real.',
  },
  nb: {
    pauseBeforeLeaving: 'Velg «Sett simuleringen på pause» før du går tilbake eller starter på nytt.',
    runFirst: 'Velg «Start maskinen» først, og fortsett så med oppgaven.',
    resetFirst: 'Velg «Tilbakestill simuleringen» for å redigere igjen, og fortsett så med oppgaven.',
    missingStarter: 'Startbryteren eller motoren mangler. Start på nytt for å åpne et nytt øvingsverksted.',
    missingPlatform: 'Plasser en plattform først, og velg den så i «Velg en plassert del».',
    choosePlatform: 'Velg «Plattform» i Parts-biblioteket før du plasserer den.',
    wireFirst: 'Koble først «Manuell bryter» til «Brytestyrt motorhjul». Velg hver del og bruk «Koble valgt del».',
    storageError:
      'Nettleseren kunne ikke lagre veien tilbake. Frigjør lagringsplass eller tillat lagring for nettstedet, og prøv igjen.',
    savedAction: 'Handlingen er bekreftet',
    lessonReady: 'Følg oppgaven, og velg «Neste» etter bekreftelsen.',
    illustration: 'Interaktiv illustrasjon; øvingen bruker ekte fysikk.',
  },
};
