# 04 — Редактор, UX, визуальная система, звук и accessibility

## U01 — Целевой интерфейс (P0)

Не типовой административный интерфейс с длинным списком контролов.
Продукт выглядит как премиальная инженерная игрушка: мастерская с
чёткой визуальной иерархией, главный объект — рабочее поле, атмосфера
без визуального шума. UI не конкурирует с деталями и движением.

Desktop: верхняя панель (режим/миссия, undo/redo, запуск, пауза,
reset, скорость, share, настройки); слева библиотека; центр — canvas
с рабочей областью; справа контекстный inspector. Боковые панели
сворачиваемые и изменяемой ширины, допустимый minimum, сохранение
предпочтений. При малой ширине drawer/popup вместо обрезания контента.
Mobile: максимум площади для сцены, компактный toolbar, bottom sheet
для деталей/инспектора, свайп и понятная кнопка закрытия; не заставлять
скроллить всю страницу во время игры. Landscape и portrait равноценны.

Различать edit, running, paused, victory, timeout, disconnected,
loading/reconnecting. Disabled controls объясняют причину; в паузе
пользователь понимает, продолжит ли он симуляцию или вернётся к правкам.
Не скрывать критические кнопки за hover-only UI. Confirm только для
действительно разрушительного действия; отмена вместо лишних диалогов.
Отдельный режим испытания (run/test), не путать с режимом строительства.

Приёмка: 360×640, 390×844, 844×390, 768×1024, 1280×800,
1920×1080; без horizontal overflow, перекрытия controls и недоступной
кнопки запуска. В fullscreen и при виртуальной клавиатуре сохраняется
доступ к выходу. Проверить zoom браузера 200% и reflow 400%.

Панели мигрировать на Preact по E01, не перенося в компоненты physics.
Lobby и multiplayer UI: выбрать режим, приглашать, видеть roster,
роли доступа и специализации, чей ход, готовность и результаты.
Причины отказа и недоступности действий явно объяснены; доступность
и mobile parity проверяются для каждого режима N05–N08.

DF06.3-CSS03. Панель целей использует `layout-control-gap` для заголовка
и действий кампании и `size-control-minimum` для кнопок и раскрываемых
элементов. Кодемод проверил веб-снимок `90568fb263205b8de2da027e09df094c226bd4ab`.
В Chromium совпали 16 измерений геометрии до и после при 320, 390, 768 и
1280 px, со свёрнутой и раскрытой панелью и с RTL при 200% размере текста.
Проверки релиза и полное прохождение мобильной миссии учитываются отдельно.
[Спецификация миграции](https://github.com/workbench-soft/agent-skills-private/blob/main/specs/design-distribution.md#df063--exact-value-css-codemod).

DF05. Проверка Kinetic и сборка для публикации запускают `mise run
design-check`. Проверка сверяет хеши общего снимка и выявляет рост числа
сырых цветов в `apps/games/src/styles/kinetic`. Снимок обновляется из
одобренной ревизии через `mise run design-sync` в корне сайта. Рабочая
область игры уже подключает этот снимок. Другие приложения сайта и
платформенные сценарии учитываются отдельно.

## U02 — Библиотека (P0)

- Категории, live search с нормализацией названия и синонимов,
  фильтры доступных/израсходованных, recent/favorites, понятные
  миниатюры в одном стиле, размеры/назначение, краткие tooltips.
- В миссии сначала доступные детали, недоступные можно показать
  отдельной опцией. Остаток инвентаря всегда корректен. В sandbox
  все детали доступны до технического лимита.
- С первого открытия библиотеки видны способ добавления и причина ограничения.
  В миссии с ограниченным инвентарём есть прямой переход в Free workshop;
  замена общей конструкции требует существующего подтверждения. При выборе
  детали доступно явное размещение в центре без открытия инспектора.
- Drag/drop и click-to-place, ghost preview с valid/invalid state,
  touch tap-to-place. Предпросмотр поворота/размеров, Esc отменяет.
  Физическое пересечение блокирует новое размещение; касание допустимо.
  Для двух почти параллельных неподвижных рамп разрешён неглубокий стык
  торцов: перекрытие не больше меньшей толщины или четверти любой длины,
  а поперечное смещение торцов не больше половины меньшей толщины.
  Боковое пересечение и полное наложение запрещены.
  Для команд `put` с `allowConcurrentPlacement` сервер повторно проверяет
  занятую геометрию при актуальной и устаревшей ревизиях. Отказ не создаёт
  новую ревизию; повтор ранее принятой команды возвращает её квитанцию.
  Выравнивание, распределение и поворот группы не создают новых пересечений:
  общая проверка `newOverlap` работает в комнате и в локальном проекте.
  Прежние пересечения старых проектов остаются редактируемыми. Undo и Redo
  возвращают прежнее состояние без этой проверки, иначе старый проект с
  пересечением потерял бы отмену. Одиночный перенос и вставку проверяет клиент, а сервер
  отклоняет правку устаревшей ревизии.
  Клавиатура позволяет выбрать тип и поместить в центр видимой сцены.
- После подтверждения размещения новая деталь остаётся выделенной, а
  предпросмотр закрывается. В миссии и свободной мастерской деталь сразу
  можно перемещать и поворачивать. В свободной мастерской повторное
  размещение включается явно. Пошаговое обучение сохраняет свой режим.
- Поиск и фильтры не сбрасывают выбор, scroll position и focus
  без причины. Для 200+ элементов измерить DOM cost, при необходимости
  использовать windowing/virtualization с доступной альтернативой.
- Компоненты показывают loading/error placeholder для ассетов;
  не ждать загрузки всей библиотеки перед первым размещением.

Приёмка: найти любую деталь по названию, материалу, назначению;
добавить её всеми тремя способами (mouse/touch/keyboard); exhausted
item недоступен и на сервере, а не только визуально.

## U03 — Редактирование сцены (P0/P1)

- Selection одним кликом, Shift add/remove, box selection, группа,
  select all editable; locked details заметно отличаются, их можно
  инспектировать и использовать в связях, но нельзя удалить/сдвинуть.
- Drag с pointer capture и корректным cancel; локальный ghost,
  атомарный commit операции. При разрыве связи drag отменяется или
  явно сохраняется как unsent draft, не теряется молча.
  При перемещении, повороте и растяжении проверяется каждый предложенный
  pose до обновления preview: при коллизии остаётся предыдущий допустимый pose.
  Для жёсткой группы операция атомарна: общие правила `translate-parts` проверяют
  пересечения с неподвижными деталями до изменения конструкции (до привязки
  к сокетам в миссиях W17). Сенсоры без коллизий, оси-гвозди
  и рассчитанное зацепление шестерён/реек сохраняют существующую механику.
  Клавиатурные шаги, точные координаты и параметры формы также не должны
  создавать пересечение твёрдых деталей, кроме допустимого стыка рамп.
  Дублирование деталей и групп, а также вставка фрагмента ищут свободное смещение всей
  копии, сохраняя её геометрию и связи; без подходящего места операция
  не отправляется.
- Rotation handle, keyboard increments, numeric position/rotation,
  configurable grid snap, snap to endpoints/gear spacing, align,
  distribute, duplicate, copy/paste, delete, undo/redo.
- Ввод числа допускает десятичное значение, локаль, clamp и validation;
  не отправлять NaN. При выборе другой детали незавершённый ввод
  либо применить валидно, либо отменить с понятным объяснением.
- Inspector показывает название, physical properties, состояние
  сигнала/порта, входы, связи, ограничения и редактируемые параметры.
  Для разных типов контекстные controls, не универсальная стена.
- Связи: выбрать порт, подсветить совместимые endpoints, preview
  направления, допустимое расстояние, самостоятельный выбор/удаление
  каждой связи. Ошибка объясняет конкретное ограничение и как исправить.
- Undo/redo работает в пределах автора/ревизии; не отменять действие
  другого человека. Мультивыбор сохраняет относительное положение
  и внутренние связи, при невозможности — единая атомарная ошибка.
- Поддержать pinch-to-zoom, pan, inertial pan с bounded velocity,
  smooth zoom-to-pointer, fit scene/selection, кнопки zoom и reset
  view. В 3D orbit отдельный gesture, не конфликтующий с drag детали;
  одинаковый hit-test в 2D и 3D. Reduced motion отключает инерцию.
- Fit All показывает весь механизм и цели миссии даже при масштабе ниже
  15%. Ручное приближение начинается с текущего масштаба без скачка.

Приёмка: построить механизм из 30 деталей без drag, только клавиатурой;
построить тот же механизм touch. Проверить drag за границу canvas,
pointercancel, двухпальцевый жест, scroll библиотек, precise snapping,
одновременный выбор удалённой детали и потерю сети.

## U04 — Симуляция и отладка (P0/P1)

- Play/pause/resume/reset, step (P1), 0.25×/0.5×/1×/2× (P1)
  как определённая серверная политика; физический dt не менять.
- Live trace по выбранному объекту: скорость, направление, контакты,
  сигнал и таймер; debug overlay включается по желанию и не заслоняет
  обычную игру. Граф цепочки показывает причину остановки.
- Цели обозначить визуально и словами; прогресс отдельных целей
  с доступной текстовой альтернативой, успех не только по цвету.
- При fail/timeout объяснять состояние, показывать доступные варианты
  «исправить», «повторить», «подсказка». Симуляция не зависает в
  неопределённом режиме после disconnect/timeout.
- Replay с versioned blueprint, seed и event log; visual interpolation
  не влияет на win. Для длинного replay — bounded storage и seek index.

### U04 — Spatial replay worker

A production capture of spatial mission `-357` on `57da426b` reached
the replay worker and failed because that worker had no Rapier instance.
The worker now registers its own lazy Rapier loader. Replay preparation
validates the file and memory budget before initializing the solver. The
regression test checks a planar recording followed by a spatial one,
the exact final tick and the transferred pose buffers. The replay canvas
continues to show the planar projection of spatial motion.

[#2611](https://github.com/workbench-soft/workbench-soft.github.io/pull/2611)
merged at `062ec5e6`. Chromium checked that release before and after the
test at 1280 × 800 and 390 × 844. Both sessions stepped mission `-357`,
captured and exported the replay, then opened the exported file in a fresh
replay session. The recording finished at tick 1, the local run and blueprint
matched their original records, and both tests opened zero room sockets.
[Games deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50704220008/job/156460042874).

## V01 — Арт-дирекция и 3D (P1)

Цель: цельный стиль игрушечной инженерной мастерской уровня качественной
инди-игры. Детали выглядят как узнаваемые объекты, не одинаковые кубы
и цилиндры с перекраской. Система масштаба и материалов едина.
Сначала создать art bible с палитрой, освещением, формами, типографикой,
примерами 10 деталей, UI components и motion guidelines.

- Структуры: фаски, пазы, крепёж, дерево/металл/резина/стекло,
  понятная контактная поверхность. Шестерни с зубцами, шкивы с пазом,
  ремень огибает ролики, рычаги имеют ось и опору, конвейер показывает
  движение полотна. Электрика: порты, провода, лампы, стрелки потока.
- Хомяк — узнаваемая отдельная модель с телом, лапами, мордочкой,
  ушами и анимацией бега внутри вращающегося колеса. Не вращать
  животное вместе с клеткой. Анимация зависит от скорости и состояния
  мотора; при паузе заморожена. Аналогичный контракт для новых игрушек.
- Профессиональные ассеты glTF/GLB либо качественная процедурная
  геометрия; Blender offline pipeline, glTF tooling, Meshopt/KTX2
  при подтверждённой пользе. Использовать оригинальные или лицензионно
  чистые модели, хранить provenance и лицензии. AI может помочь с
  концептами/текстурами; не считать 2D AI-картинку 3D-моделью.
- LOD и общий material/texture atlas, instancing по типам,
  lazy load, disposal. Не включать десятки тысяч полигонов на каждую
  мелкую деталь. Согласовать proxy collision с видимой формой.
- Мягкое освещение, читаемая глубина, аккуратные тени и эффекты.
  Никакой bloom/blur, снижающей читаемость. Quality settings
  low/medium/high/auto; low не лишает игрока важной информации.
- 2D тоже polished: иконки и контуры, текстура без excessive gradients,
  выбранная деталь и ghost видимы. 3D camera не меняет физические
  координаты. Провода, ремни, цели и курсоры совпадают с 3D-проекцией.

Приёмка: 200+ каталожных моделей имеют 3D representation и узнаваемый
preview; 10 эталонных моделей проходят ручное сравнение с art bible;
все ключевые механизмы визуально показывают реальное состояние.

## V02 — Motion и feedback (P1)

Короткие transitions 120–220 ms, natural easing, micro-feedback
постановки/соединения/достижения цели. Camera inertia только при
активном вводе; не держать requestAnimationFrame в покое. Motion
объясняет взаимодействие, не задерживает ввод. При reduced motion
использовать мгновенные состояния или слабые fades. Частицы/конфетти
ограничены budget, не мешают сцене и не запускаются при каждом кадре.

## V03 — Звук (P1)

- Быстрое управление музыкой: кнопка ноты открывает компактную панель под собой,
  внутри вертикальный слайдер (100% сверху) и отдельный mute. В закрытом состоянии
  оба скрыты; открытие не меняет уровень. Повторный клик, клик вне панели и Escape
  закрывают её; после Escape фокус возвращается к кнопке.

- Sound off по умолчанию до user gesture, отдельные master/effects/
  music levels, mute, сохранение локально; никакой синхронизации
  пользовательской громкости с другими игроками.
- Событийные звуки материала, щелчка, отскока, металла, ремня, колеса,
  электрического сигнала, победы; не воспроизводить каждое resting
  contact. Выбирать несколько наиболее важных событий/кадр,
  cooldown, max polyphony, bounded gain; избежать clipping.
- Loop motor/fan/hamster только при работающем устройстве, fade
  при pause/reset/disconnect/background; освобождать AudioNodes.
- Original music или корректная лицензия, необязательный спокойный
  фон. Audio не является единственным способом понять событие.
- Web Audio API; Howler.js рассмотреть только при необходимости
  robust asset playback/cross-platform, не переписывать рабочий
  код без причины.
- Audio startup, interruption and failure have truthful accessible feedback and
  an explicit retry. A short test sound works without building a machine.
  Failed preference writes are identified as session-only settings.
- Load synthesis only after activation; unchanged frames must not reschedule
  audio parameters or suspension timers. Muted local runs drain historical
  impacts without selecting device loops. Measure actual rendered samples,
  scheduling cost and bundle size, alongside keyboard and WCAG 2.2 checks.

## A01 — Accessibility (P0)

WCAG 2.2 AA как целевой стандарт, ручная проверка плюс автоматизация.
Наличие axe smoke не является полной сертификацией.

- Семантические button, label, fieldset, heading, status, dialog;
  полная клавиатурная навигация, видимый focus, логичный tab order,
  Escape и focus restoration, no trap. Shortcuts не срабатывают
  в text inputs, есть доступный список и возможность отключения.
- Canvas — визуальная область; эквивалентный DOM-интерфейс для
  списка деталей, позиции, связей, инвентаря, целей, сигналов,
  редактирования и запуска. Screen reader не обязан читать пиксели.
  Не озвучивать каждую сетевую координату; throttled live region.
- Контраст текста >=4.5:1 (обычный), крупного >=3:1, важного
  UI/non-text >=3:1; colour-blind safe palette, текст/символы
  дополняют зелёный/красный. Touch targets >=44 CSS px как цель,
  достаточный spacing. Уважать reduced motion и zoom.
- Проверить NVDA/Windows, VoiceOver/macOS/iOS, TalkBack/Android,
  keyboard-only, high contrast, reduced motion, touch, 200% zoom.
  Все критические сценарии без мыши и без звука.
- Локализация EN/RU как минимум, затем языки Games: строки вынесены
  из JS/Astro, pluralization, locale numbers, длинные подписи,
  направление текста где необходимо, fallback без missing key.

## Changes

### 2026-12-04 W08/V03: local mixer and simulation audio

- **Why:** V03 has only a saved master slider and generic impact/victory tones.
  Main `098c0fd` has no channel mixer, working-device loops or audio teardown.
  Issue #386 has no active claim and no open W08 PR was found. W01/W02/W03/W04,
  W05/W07/W10 and the separate accessibility rollout retain their current scope.
- **Scope:** finish the V03 audio slice with local master/effects/music levels,
  mute and gesture-gated playback. Keep the existing master and mute keys readable.
  Music is an original optional procedural phrase, initially at zero volume.
  Audio remains supplementary to the existing visual and textual feedback.
- **Events:** observe actual fresh contact impulses with material-aware timbres.
  Suppress resting contacts and select at most three impacts per frame.
  Add optional bounded audio data to live frames without changing physics, goals,
  command validation, solver versions or saved records. Older frames still play
  the existing aggregate collision sound. Optional observations fit the existing
  frame cadence budget; excess impacts and lower-priority loops are dropped.
  Checkpoint replay clears historical impacts before any resumed frame.
  Device loops follow actual powered
  motion or belt/fan operation; signal changes and committed edits have brief cues.
- **Lifecycle:** use a bounded voice pool and conservative gain limits. Fade and
  stop device loops/music on pause, reset, victory and timeout. Silence and suspend
  audio on disconnect, hidden document and page hide; close and disconnect nodes
  on teardown. Returning to the page must not replay old impacts or stack loops.
  No AudioContext or audible playback is created before a user gesture.
- **Steps:** commit this plan; publish a scoped draft PR; add bounded physics
  observations and the Web Audio engine in independent modules; connect the local
  mixer and lifecycle; verify behavior and document actual remaining limits.
- **Acceptance:** prove channel persistence and denied-storage fallback; actual
  material collisions and resting-contact suppression; powered/stopped loops;
  cooldown/polyphony/gain bounds; pause/reset/disconnect/background cleanup;
  resumed playback without duplicate nodes; gesture gating; keyboard/touch mixer
  use at desktop/mobile widths; and compatibility with the full Games test suite.
  Run lint, both TypeScript checks, build and browser smoke. Measure bundle and
  frame overhead. Require final-head CI, merged PR, actual Games deployment and
  matching-release production checks before recording this slice as verified.
- **Docs:** add app audio guidance and release notes, then update the W08 status
  and task register with release evidence. Full W08 remains open for V01/V02 art,
  models, LOD and manual visual/audio acceptance on the reference devices.
- **Integration:** W10 PR #800 landed during implementation. Its local/offline
  runs use the same material observations, power-aware loops and channel mixer.
  Local committed revisions click only after storage adoption; recovered victories
  do not replay a result chime. Preserve the W10 and W08 browser suites together.

### 2026-12-04 W08/V03: finish performance, recovery and mixer acceptance

- **Why:** the user requests end-to-end completion at the highest performance,
  UX and accessibility bar. The shipped controls cannot explain constructor or
  resume failures, a closed context cannot be replaced, and failed storage still
  displays a saved claim. Measurement found 54,000 AudioParam calls across 1,500
  unchanged four-device frames and 151 suspension timers across 150 muted frames.
- **Defaults:** retain sound off, master/effects 100%, music 0%, device-local
  preferences, gesture-gated playback and supplementary visual/text feedback.
  Add a short explicit test sound; keep a calm, static panel with native sliders,
  clear percentages, 44 px targets, visible focus and forced-colors support.
- **Implementation:** split preference/status, lazy engine activation and playback
  eligibility by responsibility. Create/resume the context inside the gesture,
  then load synthesis; deduplicate concurrent starts and cancel stale results.
  Publish startup/ready/interrupted/error states and retry closed/failed contexts.
  Return storage outcomes without losing in-memory preferences or falsely clearing
  an unsaved setting. Deduplicate gains, run state and unchanged loop tuning;
  skip unneeded local selectors while draining both historical impact queues.
- **Measurement:** preserve existing voice/gain and network budgets. Unchanged
  frames should schedule no AudioParam writes; already-suspended mute should add
  no timers. Compare entry/chunk bytes and browser scheduling percentiles against
  main `6e3cf7c`. Render production synthesis with native OfflineAudioContext to
  verify finite audible output, channel scaling, material/device distinctions,
  fades and the conservative peak bound; no duplicated substitute sound graph.
- **Acceptance:** add real Tab/Shift+Tab paths, stable focus and percentages,
  supported WCAG 2.2 rules, measured targets/contrast, 320 px reflow, enlarged text,
  reduced motion and forced colors. Exercise unavailable, pending, failed and
  recovered audio, denied storage, zero channels and empty workshop preview.
  Run the audio acceptance on Chromium, Firefox and WebKit where supported,
  keeping engine names distinct from physical-device acceptance. Preserve the
  full Games and Kinetic regressions and the 100-line code-file gate.
- **Shipping:** commit this plan first, publish a scoped draft PR, implement and
  review independent modules, measure and run the app, then require green checks,
  merge, actual Games deployment and exact-source production acceptance.
  Store reproducible reports and update the audio guide, changelog and W08 ledger.
  Physical listening, native OS interruptions and actual assistive-technology
  checks remain explicit human acceptance; unrelated W08 art work is unchanged.

### 2026-12-04 W08/V03: production acceptance network guards

- Production acceptance on release `f5c6784d` passed Firefox and WebKit.
  Chromium observed an analytics request reaching the safe fallback before the
  injected meta policy; that disproved the policy-first timing assertion.
- Install test network guards before navigation, including parser/preload traffic.
  Preserve actual application responses, strict production TLS and Firefox's
  service-worker offline recovery. Keep content security policy as an additional
  layer and report which guard blocks a request.
- Verify zero upstream telemetry with a controlled parser/preload fixture, then
  repeat the browser and exact-source production gates. Keep the completion
  release unverified until all three production engine reports pass.

### 2026-12-04 W08 release: peer-command readiness in acceptance

- Release `e7450ddb` exposed a separate W07 production fixture race: the test
  observed one peer's new revision, then sent the inverse edit before its sender
  finished durable acknowledgement and local storage settlement. The sender
  correctly declined that input; the restore command was never transmitted.
- Wait for the sender's existing public `saved` state before the inverse keypress.
  Preserve every revision, geometry, cancellation and peer-agreement assertion.
  Product code and persistence behavior remain unchanged. Verify the correction
  through CI and exact-source production before final release evidence is recorded.

### 2026-12-06 W07/U01–U02: first-build discovery

User report: a new player could not discover how to add a basic mechanism or
understand unavailable pieces. The restricted first mission hides most types.
Expose its restriction and a guarded Free workshop action before the filters;
show the existing edit-readiness reason while placement is blocked. Emphasize
the Parts entry and offer a visible centre-placement action outside Inspector.
Retain authoritative inventory, existing confirmation and click/tap/drag/keyboard
placement. Cover restricted-to-sandbox and compact placement with browser checks;
physical novice acceptance and deployment remain open until verified.

### 2026-12-12 Orbit drag turns the board with the hand across

The owner found the 3D orbit drag turned the wrong way across: a drag left
brought the board's left edge closer. `moveViewRotation` in
`apps/games/src/kinetic/view-rotation-drag.ts` now flips the move across, so a
drag left pushes the left edge away and a drag right the right edge. The up
and down drag, the View menu steps and the spatial 3D orbit keep their
direction. Docs: `apps/games/docs/features.md`, `apps/games/CHANGELOG.md`.
