# Kinetic — завершение мобильного игрового опыта

Статус: OPEN. Спецификация продолжения от 2026-12-14 AEDT.
Приоритет: P0 для KUX07–KUX10, P1 для дополнительных удобств KUX11.
Родители: [KUX01–KUX06](mobile-ux.md), W01, W07, W11 и W15
[основного roadmap](../kinetic-studio.md). Эти ID декомпозируют оставшиеся
критерии существующих пакетов, а не создают второй backlog.

## 1. Исходное состояние и границы

Срез исходников: `d586704a1229fe531133389a4f170d7acb6ee519`. В main уже есть компактный
выбор деталей с остатками, раскрываемые цели, кнопки с иконками,
однопальцевое размещение, увеличенный захват, начальное кадрирование
плоской миссии и единая Run/Pause. Основные изменения: [#1982](https://github.com/workbench-soft/workbench-soft.github.io/pull/1982),
[#1984](https://github.com/workbench-soft/workbench-soft.github.io/pull/1984),
[#1987](https://github.com/workbench-soft/workbench-soft.github.io/pull/1987),
[#1992](https://github.com/workbench-soft/workbench-soft.github.io/pull/1992)
и [#1993](https://github.com/workbench-soft/workbench-soft.github.io/pull/1993).

Подтверждённый исторический срез `255732ab780e4b4966d15cda7b7741bee6d31f37`:
[Games 49220804417](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49220804417)
прошёл проверки и deploy; [mobile-ux job 151421754703](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49220804401/job/151421754703)
прошёл. В том же browser quality run не прошли editor, authoring и
collaboration; [W04 engines 49220804395](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49220804395)
не прошёл на Firefox и WebKit. Это исторические результаты, не утверждение
о текущих регрессиях. Перед реализацией сверить свежие main, активные PR,
проверки и фактическую ревизию Games в production. Не переписывать
работающие функции. Открытый на момент сверки PR #1854 требует проверки
пересечения и владельца перед изменением тех же файлов.

Цель — дать человеку построить и исправить механизм на телефоне без борьбы
с редактором. Не расширять кампанию, физику, сетевые режимы и каталог.
Сохранять локальный прогресс, авторитетные правила редактирования,
совместимость старых сохранений, Undo/Redo и поддержку desktop/2D/3D.

## 2. KUX07 — Контекстные действия выделенной детали (P0)

- [x] Одно касание выделяет деталь и показывает компактный немодальный
      блок рядом с её видимой границей. Доступны поворот в обе стороны на
      существующий шаг, удаление и переход к свойствам. Иконки имеют локализованные
      доступные имена. Точные свойства остаются в Inspector, не дублируются.
- [x] Блок не перекрывает саму деталь, точки захвата и порты, цели,
      Run/Pause и соседние контролы. Позиция пересчитывается при смене
      видимой области, ориентации и масштаба; при нехватке места использовать
      ближайшую свободную область или компактный док. Не сдвигать камеру
      автоматически ради блока и не уменьшать цели касания.
- [x] Во время drag/placement/pinch и Run блок скрыт либо не участвует
      в hit-test. Выбор пустого поля, отмена и смена режима закрывают его.
      Для locked/viewer/pending запрещённые команды не активируются;
      для группы доступны только поддержанные групповые действия.
- [x] Поворот и удаление проходят через существующие модели разрешений,
      проверку актуального selection/revision, подтверждение разрушительных
      операций по действующей политике и общий command pipeline. Один жест —
      не более одной правки. Undo/Redo работают так же, как из Inspector.
      Не создавать альтернативный обработчик удаления или хранилище выделения.
- [ ] При открытии свойств фокус переходит к нужному контролу; после
      закрытия возвращается в осмысленное место без потери выделения.
      Клавиатурные и экранно-дикторские эквиваленты обязательны.

Точки входа: `Workbench.tsx`, `part-actions-ui.ts`,
`part-action-model.ts`, `selection-action-model.ts`,
`selection-action-context.ts`, `selection-actions.ts`,
`visible-scene-centre.ts`, существующий Inspector и общий panel controller.
Проверить текущие контракты перед выбором реализации.

Приёмка: на 320×568, 390×844, 844×390, tablet и desktop выбрать, повернуть,
открыть свойства, удалить и отменить удаление. Проверить near-edge, zoom,
off-screen, locked, viewer, multi-select, pending edit и одновременное
изменение комнаты. Ни одна команда не должна затрагивать новую деталь
из-за устаревшего callback. Поле остаётся доступно.

## 3. KUX08 — Первая миссия и непрерывность сенсорного редактирования (P0)

- [x] Добавить отдельный E2E именно для первой миссии кампании по маршруту
      нового игрока: открыть кампанию, первую миссию, выбрать доступную
      рампу/деталь из короткого ряда, поставить её, переместить одним пальцем
      и проверить новую позицию в сохранённом чертеже. Идентификатор миссии
      и доступную деталь получать из актуального campaign fixture; не
      подменять сценарий произвольной sandbox или relay-миссией.
- [ ] При касании выбранной для размещения детали видна привязка, при
      перемещении она следует за пальцем без скачка; отпускание над разрешённой
      точкой сохраняет ровно одну команду. Для уже добавленной детали
      отпускание сохраняет новую позу, а не только перемещает ghost.
      Проверять до/после подтверждения записи, перезагрузки и Undo/Redo.
- [ ] Промах/недопустимое место не расходует запас; пользователь видит
      причину и может повторить попытку без открытия каталога. Тестировать
      изменение только высоты viewport во время gesture, изменение ширины,
      второй палец, pointercancel, lost capture, выход за поле, нажатие на
      панель, reconnect и rejected edit. Прерванные операции не оставляют
      ложного сохранения или лишней записи Undo. Не обходить серверную валидацию.
- [x] В первой миссии на 320×568, 390×844 и 844×390 разместить деталь за три касания
      (Parts → деталь → поле) без сброса вида. Начальная сцена свободна от
      целей интерфейса, уведомления и кнопок. Запас уменьшается на единицу.
      Описание не расходует запас. Отмена следующего размещения одним
      касанием сохраняет остаток, чертёж и ревизию.
- [ ] Проверить точность захвата соседних и заблокированных деталей,
      сохранение предпочтений каталога.
- [ ] Run/Pause/Resume, Edit/Reset и возврат из фонового режима сохраняют
      проект и ожидаемую позицию камеры. Проверять локальную кампанию и
      существующую совместную комнату отдельно; не менять progression rules.

Сценарий KUX05 остаётся дополнительным обязательным gate. Точки входа:
`pointer-touch.ts`, `pointer-edit.ts`, `part-drag.ts`,
`viewport-touch-resize.ts`, `placement-action.ts`, `part-hit.ts`,
`MissionPartRail.tsx`, `kinetic-mobile-ux-edit-loop.ts`.

Первый срез KUX08: начальная привязка ghost к касанию, завершение переноса
по координатам отпускания и отмена захваченного touch над панелью.
Добавлен отдельный Chromium E2E `kinetic-first-campaign-touch.ts` в
существующий shard `mobile-ux`: вход из главного меню, первая миссия из
fixture, описание без правки, drag/release, отмена, сохранение, reload и
Undo/Redo ([#1997](https://github.com/workbench-soft/workbench-soft.github.io/pull/1997), `af17086a`).
Отдельный сценарий `kinetic-first-campaign-local.ts` использует обычный
маршрут локальной кампании при эмуляции признака offline, настоящий IndexedDB,
проверяет отсутствие записи до release, отмену и повтор после отпускания над
панелью, перемещение, Run/Pause/Resume/Reset и reload без room socket.
Это не проверка офлайн-доставки ресурсов или физического устройства.
В отдельном Chromium reproduction быстрый drag по canvas с
`touch-action: none` подавлял следующий native click (0/12); отмена только
cancelable legacy touchmove на canvas сохранила pointer events и дала 12/12
одиночных активаций. Исправление ограничено плоским canvas, сценарий
первого Play tap после сохранённого переноса остаётся обязательным без retry.
Обе проверки первой миссии прошли после #2023 в
[mobile-ux 151506276287](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49246688530/job/151506276287)
и [mobile-ux 151506344365](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49246709859/job/151506344365):
совместное размещение/перенос/reload/Undo/Redo и локальный Play/Pause/Resume/Reset.
Общий shard остаётся красным на прежнем сценарии KUX05: проверка точки
захвата после pinch и выбор исходного порта. KUX05 теперь ждёт кадры
перестройки панели до и после Reset View, заново вычисляет координаты после
pinch и проверяет реальные DOM hit targets перед жестами. Проверки команд,
ревизий, сохранённого чертежа и Undo сохранены. Это проверка гипотезы
об устаревшей геометрии теста; возможное перекрытие после стабилизации
остаётся ошибкой, а не исключением из приёмки. Новый CI ещё не подтверждён.

На [mobile-ux 151510397899](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49247911449/job/151510397899)
после #2026 обе проверки первой миссии снова прошли. В KUX05 начальная
точка переноса доступна; конечную перекрывает уведомление об отмене pinch.
Проверка выбирает одну из близких свободных точек с запасом от края
HUD, сохраняет строгую проверку начальной точки и подтверждает изменение
позы именно этой детали. Отдельно первая миссия теперь проверяет
отпускание перемещаемой детали над кнопкой Parts: без открытия панели,
команды, изменения ревизии или ложного Undo; повторный перенос обязателен.
Это новые проверки, их прохождение на main ещё не подтверждено.

На [mobile-ux 151543880755](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49257823988/job/151543880755)
и [mobile-ux 151545353758](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49258253413/job/151545353758)
прошёл весь shard, включая обе проверки первой миссии и KUX05 на пяти
размерах viewport. Добавлено отдельное изменение ширины и только высоты
во время нативного drag в первой миссии: при изменении ширины видна причина
отмены, состояние чертежа, ревизия и история не меняются; при изменении
высоты до release нет команды, после release ровно одна сохранённая
правка. Reload/Undo/Redo проверяются после неё. Этот сценарий прошёл на
[`270dcd47`, mobile-ux 151547515609](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49258890497/job/151547515609),
вместе с KUX05 на пяти размерах viewport; Games, W04 browser engines,
Pages и [production HTTP smoke](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49258890466/job/151550091272)
подтвердили ту же ревизию. Остальные browser shards ещё не все зелёные.

В первой миссии добавлена проверка реальной потери pointer capture через
DOM `releasePointerCapture` при нативном переносе. Наблюдается событие
`lostpointercapture`, затем продолжается жест и выполняется release.
Проверяются отсутствие команды, новой ревизии, изменения чертежа и
ложного Undo, затем обязателен успешный свежий перенос. Проверка нового
теста подтверждена на [`8e084f9b`, mobile-ux 151553413077](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49260630951/job/151553413077);
весь KUX05 также зелёный.

Сетевой сценарий использует ту же приватную комнату первой миссии после
reload, без подмены ответов Worker: WebSocket закрывается во время
удержания детали, после release проверяется возвращение того же
участника, прежний чертёж, история, отсутствие replay и свежий перенос.
Затем исходный edit удерживается до реальной правки второго участника.
Worker должен отклонить устаревший edit, не менять чужую ревизию и не
создавать Undo; новый touch отправляет новый commandId с текущей
ревизией. Оба сетевых сценария и весь mobile-ux прошли на
[`d71c2701`, job 151555823809](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49261344521/job/151555823809).
На [`da58baa5`, job 151645071913](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49287244000/job/151645071913)
сетевые сценарии снова зелёные, но новый gate KUX05 (из #2066) выявил
лишнюю высоту узкого ряда на 320 px. Пустые placement/context mount
больше не занимают место; flex-basis соединения использует минимальный
токен кнопки, доступная ширина распределяется без уменьшения touch target.
Тест проверяет прямоугольники всех пяти основных кнопок, одну строку,
отступы 8 px, доступность соединения и отдельный контекстный dock, если
он нужен. Новая проверка требует прохождения CI.

Исполнение CI, оставшиеся прерывания, каталог и мобильная приёмка — OPEN.

KUX10: браузерная проверка каталога явно раскрывает полный каталог через
заголовок компактной панели, проверяет скрытие вторичных настроек при
сворачивании и сохранение раскрытого состояния при смене ширины. Это
устраняет устаревшее предположение теста о доступности полного каталога
в быстром режиме; прохождение новой ревизии остаётся обязательным.

## 4. KUX09 — Производительность на реальном мобильном устройстве (P0)

Сначала снять baseline, затем профилировать. Использовать бюджеты
[E03](06-engineering.md#e03--performance-budgets-p0), а не считать зелёный
headless smoke доказательством комфортного FPS.

- **Плавность:** Устойчивые ≥30 FPS на reference low-end, 60 FPS на подходящем устройстве.
- **Отклик касания:** p95 ≤50 мс до видимой реакции; INP ≤200 мс на целевой нагрузке.
- **Запуск:** Полезное интерактивное 2D ≤2.5 с на reference mid-range/4G.
- **Физика и сеть:** Сохранить 60 ticks/s, p95 tick ≤8 мс и действующие E03 сетевые бюджеты.
- **Регрессия:** Не ухудшать p95 более чем на 10% без обоснования; соблюдать существующие heap/GPU gates.

- [ ] Снять сравнимые before/after профили на физическом Android
      (reference low-end и mid-range, если доступны) и iPhone/Safari.
      Указать модель/SoC, OS, браузер, refresh rate, viewport, DPR, температуру
      или thermal state при наличии, сеть, quality mode, исходный SHA,
      scene seed, повторения и median/p95. Эмуляция и физическое устройство
      помечаются раздельно; недоступные устройства остаются OPEN.
- [ ] Повторить не менее трёх измерений на одинаковой нагрузке: cold/warm
      start первой миссии, drag/zoom при 30 деталях, 100-детальная конструкция,
      240-детальный стресс из E03, смена миссий, длительная сессия и
      background/resume. Отдельно измерить p95 frame time, input response,
      память, длинные задачи, активность в покое и восстановление ресурсов.
      Использовать имеющиеся benchmark/heap/soak сценарии; не создавать
      дублирующую систему тестирования.
- [ ] Оптимизировать только измеренные причины: лишние перерисовки,
      layout thrashing, повторный mount, выделения памяти, каталог/инспектор,
      GPU/аудио и ненужные кадры в покое. Адаптивное качество вправе снижать
      декоративные эффекты, но не физическую точность, hit-test, темп
      симуляции, сохранение и совместную согласованность.
- [ ] Записать raw measurements и сравнение в evidence с точной
      ревизией. Если показатель не достигнут, оставить конкретный blocker,
      профиль и следующий шаг. Не снижать пороги или исключать неудобные
      fixtures ради зелёного CI.

Подготовка измерений: существующий GPU benchmark расширен сырыми выборками
render/readback, отдельными интервалами RAF, повторными измерениями и
режимом запуска на физическом устройстве. [Протокол KUX09](../../apps/games/docs/kinetic-render-quality.md#kux09-comparable-device-frame-evidence).
Это диагностический инструмент, не замер production gameplay.
[Run 49236903722](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49236903722)
прошёл 75 тестов и проверку GPU lifecycle; [сырые данные](../../apps/games/docs/evidence/kinetic-kux09-render-9b388078.json)
для 240 деталей сохранены (один повтор, SwiftShader, 4× CPU throttle,
`9b388078b153779105b671ec6748abb9b86cb0e6`). CI запускает три
повтора на 30/100/240 деталях; новый результат ещё не получен.
В существующем Chromium mobile-ux smoke трижды повторяется local-сценарий
первой миссии: launch-to-ready, touch move-to-confirmed-save, warm reload,
сырые Event Timing и Long Tasks. Это наблюдаемые driver timings, не
физический input-to-visible/INP или 4G startup; результат CI ещё не получен.
Физические профили, before/after, production gameplay и оптимизации по
измеренным причинам остаются OPEN.

## 5. KUX10 — Реальная приёмка и публикация (P0)

- [ ] Свежие mobile-ux, editor, authoring, collaboration и применимые
      Chromium/Firefox/WebKit checks зелёные на итоговой ревизии.
      Перепроверить ранее падавшие сценарии, исправить причину, не ослабляя
      asserts и publication gates. Пройти существующий набор Games checks
      и фактический Cloudflare deploy; Pages не является релизом Kinetic.
- [ ] На физических Android/iOS пройти KUX07–KUX09, включая portrait,
      landscape, системный Back, изменение системных панелей браузера,
      safe areas, экранную клавиатуру, потерю фокуса и возврат.
      Отдельно проверить TalkBack/VoiceOver, клавиатуру, масштаб/крупный
      текст, контраст и reduced motion по WCAG 2.2 AA.
- [ ] Независимая проверка новым игроком: без помощи пройти первую
      миссию с добавлением, переносом, поворотом и запуском; при ошибке
      найти исправление или подсказку. Использовать действующий
      [C02 playtest protocol](../../apps/games/docs/kinetic-campaign-playtest.md),
      не подменять его агентским просмотром. Сохранять наблюдения без
      персональных данных; необъяснимые остановки/промахи возвращать в KUX07–KUX09.
- [ ] Сверить фактический source marker опубликованного Games с SHA
      приёмки и выполнить безопасный production smoke. Зафиксировать
      main Checks, AutoHeal или точную причину отсутствия результата,
      deploy job, screenshot review, измерения и ручные шаги.
      Успешный старый deploy не доказывает новую версию.
- [ ] При реализации каждого среза обновить текущую спеку, repo docs
      и применимые девять языковых каталогов, архитектуру/гайд сайта
      через `feature-docs`; проверить parity и publication. Не публиковать
      будущие возможности как уже доступные. Поддерживать
      [status](08-status.md) и [реестр](11-task-register.md).
      DONE только при доказательствах всех применимых критериев.

KUX10: переход из кампании к сохранённым чертежам позиционирует и фокусирует
заголовок раскрытия; соседние секции разделены каноническим отступом.
Тест требует доступный заголовок и сохраняет полную проверку axe. При
нарушении target-size дополнительно фиксируются clipping ancestors,
точки hit-test и скриншот. Полная приёмка остаётся OPEN.

### KUX10 — browser matrix and release blockers, 2026-12-15

- Revision `92e3b1f5fc2e9b159fe64953509802dce6ba7b82`:
  [all five Chromium shards](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49434389965)
  and [Firefox/WebKit](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49434389838)
  passed. Authoring and collaboration, including the existing axe gate,
  are green on that revision; this is not proof for a later source.
- Main [Games 49472322030](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49472322030)
  failed on `99177696`: 6140 passed, 4 failed, 1 skipped; deployment skipped.
  [#2279](https://github.com/workbench-soft/workbench-soft.github.io/pull/2279)
  pins the previously published spatial IDs and fixes an internal error code.
  [#2280](https://github.com/workbench-soft/workbench-soft.github.io/pull/2280)
  adds 168 missing keys per language to all nine mission catalogues, using
  identical original briefs and hints plus localized exact-route titles.
  Existing translations and tests are retained.
- New acceptance source `1aa5686e63a3d2aad8266f0fbc561b8a53fd078b`:
  [Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49473594333),
  [browser matrix](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49473594390)
  and [Firefox/WebKit](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49473594374)
  were started; final results and exact release marker are not yet verified.
  Earlier successful [Games deploy](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49258890466/job/151550091272)
  verified HTTP release `270dcd47712687301abb6ed6741472f805aaf324`.
  No standalone AutoHeal workflow is present in this repository; external
  AutoHeal execution evidence is not available in the connected GitHub view.
- Physical Android/iOS, TalkBack/VoiceOver, real-device measurements,
  independent C02 first-mission playtest and final screenshot review remain
  open. No checkbox is closed solely by the earlier automated pass.

Visual review of all ten images in
[artifact 16848202595](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49473594390/artifacts/16848202595)
on `1aa5686e` found a clipped lower context toolbar row at 844×390
(`w07-kux-context-844x390.png`), despite the centre-hit test passing.
Include the suggestion rail in measured context blockers, invalidate on rail
resize and assert whole-toolbar clearance. Fresh visual evidence is required;
this does not close physical or independent playtest acceptance.

### KUX10 — automated release gate, 2026-12-16

**Verified scope:** main revision `9300b47151aa047ee86c4f0fd19076cbf9408083`. KUX10 and W15 remain PARTIAL.

- **Browser matrix:** [local Worker Chromium](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49927766406)
  passed all five shards (mobile-ux, editor, authoring, catalogue and collaboration).
  [Firefox and WebKit](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49927766389)
  passed the W04 cross-engine checks.
- **Regression recovery:** [#2519](https://github.com/workbench-soft/workbench-soft.github.io/pull/2519),
  [#2520](https://github.com/workbench-soft/workbench-soft.github.io/pull/2520),
  [#2521](https://github.com/workbench-soft/workbench-soft.github.io/pull/2521),
  [#2523](https://github.com/workbench-soft/workbench-soft.github.io/pull/2523)
  and [#2525](https://github.com/workbench-soft/workbench-soft.github.io/pull/2525)
  restored the current mission and inspector fixtures without dropping the scenario assertions.
  The [catalogue job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49927766406/job/153882978874)
  passed both chain lessons (-314 and -315, four ropes each) after the earlier timeout.
  The [collaboration job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49927766406/job/153882979392)
  verified 2/4/12 sockets, stalled-client isolation, legacy compatibility, reconnect,
  private recovery and viewer isolation against the local Worker. This is not a production load test.
- **Games checks:** [run 49927768355](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49927768355)
  passed site lint, Edge and Games checks. [Games check](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49927768355/job/153883377866)
  recorded 1028 test files passed and 6393 tests passed, 1 skipped.
- **Production:** [deploy job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49927768355/job/153883377979)
  built and deployed Games to Cloudflare (version `e2e3aded-1c2e-455c-a4e9-72119631c736`).
  The remote HTTP smoke returned release `9300b47151aa047ee86c4f0fd19076cbf9408083` at
  `https://games.workbench-soft.com`, matching the browser and Games checks.
  This deploy verification did not open live rooms.
- **Remaining gates:** AutoHeal is external and its execution is not visible in GitHub.
  Physical Android/iOS, assistive technology, real-device measurements,
  independent C02 first-mission playtest, final screenshot review (including
  the 844×390 toolbar) and production 2/4/12 load/recovery remain open.
  Recheck the automated gate after relevant runtime changes; do not close KUX10 or W15.

## 6. KUX11 — Дополнительная эргономика (P1)

Брать после KUX07–KUX10 и только при подтверждённой необходимости
наблюдениями. Не раздувать интерфейс.

- [ ] До двух рядов управляющих кнопок в компактном режиме, включая
      контекстные действия, если они находятся в общей панели. Редкие
      команды — в явном меню. Частые действия доступны одной рукой.
      Убирать визуальные дубли, но не отключать функцию и не превращать
      основные действия в скрытые длинные жесты.
- [ ] Проверить понятность статусов: ошибка размещения, потеря связи,
      ожидание сохранения и результат симуляции. Убирать только дубли
      успешных/технических статусов; блокирующая причина и доступное
      восстановление остаются видимыми. Сообщения не закрывают точку захвата.
- [ ] Проверить наличие простого без-drag пути (выбор и tap-to-place,
      точное положение/поворот через доступные контролы). Улучшать только
      обнаруженные пробелы; не дублировать имеющийся Inspector.

### KUX11 — automated acceptance slice (PARTIAL, 2026-12-14)

- Browser geometry evidence on `2fba439b`: mobile-ux shard in run `49335580276` passed. At 320×568 the shared panel had two rows with the context toolbar docked in one row; at 390×844 and 768×1024 the panel and floating toolbar each had one row; at 844×390 the panel had one row and the floating toolbar two. Every measured context-button gap was 8px; context actions retained 48px targets and accessible names. The smoke checks combined `#panel-controls` rows whenever context actions are docked.
- `kinetic-mobile-ux-edit-loop.ts` exercises tap-to-place without dragging across the compact viewport matrix. Existing `placement-preview.test.ts`, `feedback-model.test.ts`, `save-status.test.ts` and `delivery-check-feedback.test.tsx` cover placement rejection reasons, connection state, pending/confirmed saves and simulation delivery outcomes.
- The context-positioner already treats `#notice` as a blocker; regression tests now assert that visible placement/recovery notices are collected as blockers and that the context toolbar avoids them.
- These are automated checks, not evidence of comfortable one-hand reach on a physical phone or clear copy to a new player. Physical Android/iOS, assistive technology, independent playtest, status-copy usability review and full KUX10 acceptance remain OPEN; KUX11 stays PARTIAL.

## 7. Дизайн и работа агентов

Норматив — [DESIGN.md](https://github.com/workbench-soft/agent-skills-private/blob/main/DESIGN.md)
и текущая архитектура, гайды, токены и component contracts единой
Workbench Soft Design Foundation. Срез для планирования:
`1f771350c1098e5a2ddd85a7332a2633f5e72a74` в agent-skills-private;
перед UI-работой перечитать свежую версию.

- Компоненты: anchored popover/toolbar, icon button, compact dock,
  disclosure и существующий Inspector; secondary/tonal и danger
  variants по канону. Одна primary action на регион. Не создавать
  отдельную систему токенов Kinetic; использовать текущий adapter
  и совместить работу с DF rollout без ослабления проверок.
- Использовать именованные `layout-control-gap` (8),
  `layout-group-gap` (12), `layout-section-gap` (16),
  `layout-panel-padding-minimum` (12), `component-panel-padding` (16),
  `size-control-minimum` (44), `size-android-touch-minimum` (48
  на Android там, где применимо), `size-icon`/`size-icon-large`,
  semantic color/focus/danger, typography label/body, radius и elevation.
  Проверять реальные границы, а не только CSS. Обычная панель ≤40%
  высоты прежнего поля; ≥50% его площади остаётся usable. Никаких
  рутинных fullscreen-модалок.
- Перед каждым PR сверять свежий main, текущий код, открытые PR,
  ownership/claims, ограничения API и применимые skills. KUX07
  (UI/actions), KUX08 (gesture/acceptance), KUX09 (profiling) можно
  брать параллельно только без пересечений. KUX10 объединяет доказательства.
  KUX11 зависит от наблюдений приёмки.
- Один безопасный срез на PR, строгие типы, ≤100 строк в новых
  handwritten source/test/script модулях. Добавить regression tests,
  реальные screenshot/geometry evidence, указать ID и design revision.
  Не менять unrelated behavior. Смержить готовый PR с head guard и
  соблюдением обязательных protections, не ждать optional CI.
  После merge проверить main, AutoHeal и production по канону.

Эта спецификация задаёт работы и критерии, но не заявляет о реализации,
текущем FPS или подтверждённой доступности на физическом устройстве.

### KUX07 — implementation slice

Компактные плоские и пространственные мастерские используют контекстную панель с поворотом, удалением, свойствами и закрытием. Действия проходят через общую проверку выделения, ревизии и сохранения; в 3D используется существующая проверка пространственной позы. При отсутствии места или выходе детали за экран панель переносится в док вне поля. Во время жеста док сохраняет размеры, но скрывает команды. Статус: реализация в main (#2002, #2005, #2013). #2013 уточняет защиту от смены выделения после подтверждения удаления и возврат фокуса при быстром закрытии Inspector. Добавлены тесты устаревших действий и доступности; полная приёмка на физических устройствах и production остаётся открытой.

KUX07 / KUX05 — у плавающей панели координаты заданы в CSS-пикселях.
На 320×568 пять кнопок помещаются в один ряд с интервалом 8 px.
После Reset проверять касанием деталь и конечную точку переноса.

KUX05 — на 844×390 после размещения проверяются и касание реле, и доступность Play.

### KUX07 — browser evidence, 2026-12-14 AEDT

В main смержены также [#2025](https://github.com/workbench-soft/workbench-soft.github.io/pull/2025),
[#2030](https://github.com/workbench-soft/workbench-soft.github.io/pull/2030),
[#2033](https://github.com/workbench-soft/workbench-soft.github.io/pull/2033):
контекстные действия закрываются при смене инструмента, короткие уведомления
не блокируют поле, редкие команды камеры не перекрывают цели миссии.

На ревизиях `73859f6c381164bd4a9480ec41d5753a9cf2b9e0` и
`c8567be6af9ccd3149a459668d8b7d6316106d16` прошёл полный mobile-ux:
[первый прогон](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49249410444/job/151515419791),
[повторный прогон](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49250269722/job/151518280631).
На 320×568, 390×844 и 768×1024 контекстные действия в одном ряду,
на 844×390 — в двух; измеренный минимальный интервал 8 CSS px.
1280×800 сохраняет Desktop Inspector. Проверки поворота, удаления,
свойств, отмены действия и сохранения выделения входят в сценарий.
Скриншоты сохранены в artifact 16733576219 повторного прогона;
визуальная проверка этих файлов вручную не подтверждена.

Статус: browser mobile-ux PASS; не считать полной приёмкой. Отдельный
[authoring job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49249410444/job/151515419139)
зафиксировал сбой маршрута Tab к Undo в desktop rail. Проверки на физических
устройствах, итоговый Games deploy и production остаются открытыми.

### KUX08 — first-campaign second-pointer cancellation regression (2026-12-15)

The existing Chromium touch E2E MUST additionally start a native captured
touch drag on a placed part in the **actual first campaign mission**, then
introduce a second finger over a reachable board target and release both
fingers. The action MUST remain cancelled: zero extra server edit commands,
no blueprint/revision changes, no new Undo entry and no stock consumed.
It MUST retain the ordinary single-finger movement, reload and Undo/Redo
acceptance immediately afterward. The scenario SHOULD use the existing
Playwright CDP touch helper and board hit-testing rather than synthetic
pointer events. This is an automated first-campaign coverage slice, not
physical multitouch or independent acceptance.

### KUX08 — first-campaign multitouch regression verified (2026-12-15)

[PR #2294](https://github.com/workbench-soft/workbench-soft.github.io/pull/2294)
merged to main as `fd8c5e5c3a1ecab347faa7e102c5ac81aa3e3893`.
The [Kinetic mobile-ux browser shard](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49508999134/job/152418507300)
passed a native second-finger interruption on the real first campaign
fixture. Its log confirms no new edit command, revision, blueprint or Undo
entry, followed by successful lost-capture, orientation/height resize,
normal touch movement, reload, history, disconnect and rejected-command cases.

The [complete Kinetic browser matrix](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49508999134),
[Firefox/WebKit W04](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49508999131),
[Games Checks and Worker deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49508999073)
and [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49508999051)
all passed for that source SHA. This MUST be treated as a verified **automated
KUX08 interruption slice**, not as physical iOS/Android multitouch acceptance,
independent first-user testing or completion of the remaining KUX07–KUX10 gates.

### KUX08 — возврат в локальную миссию

- [x] После запуска симуляции заморозить страницу Chromium и вернуть её
      в активное состояние. Проверить паузу, сохранённый чертёж и контрольную
      точку в IndexedDB. После перезагрузки продолжить ту же попытку и
      вернуться к редактированию без новой ревизии чертежа.

- [x] В первой локальной миссии сместить и увеличить сцену двумя пальцами.
      После заморозки, перезагрузки на паузе, продолжения и возврата
      в редактор центр и масштаб совпадают с выбранными до паузы.
      На `cb408aa` масштаб падал с 2,31 до 1,15. В исправленной локальной
      сборке Chromium сохранил масштаб 2,31 и обе координаты центра.

Сценарий сохранения чертежа прошёл в Chromium на локальной сборке и на опубликованной версии
`b1c1c379ec9ecb25cf0e01630f12b04c3f94a202`. Проверка на физических устройствах остаётся открытой.

### KUX08 — камера в общей комнате

- [x] В первой миссии увеличить и сместить сцену двумя пальцами, запустить
      симуляцию и перезагрузить страницу на паузе. Продолжить ту же попытку
      и вернуться в редактор. Центр и масштаб сохраняются, чертёж не меняется.
      Жест не отправляет команд редактирования. Только Reset повышает
      ревизию комнаты на единицу.
- [x] Для участника без сохранённого вида этой попытки вписать миссию
      при подключении. Возврат в редактор сохраняет его ручной масштаб.

### KUX07 — управление касанием и фокус

- [x] После установки рампы панель действий оставляет старт и приёмник
      видимыми. Проверка сравнивает границы панели и обеих меток сцены
      на 320×568, 390×844 и 844×390. Права, групповой выбор и прерывания
      проверяют тесты `context-tool-model` и `context-tool-actions`.

- [x] В общей комнате повернуть деталь на 15° вправо касанием и влево
      клавишей Enter. После каждого поворота Undo восстанавливает чертёж.
      После удаления проверить Undo → Redo → Undo вплоть до состава связей.
      На каждое действие приходится одна команда и одна ревизия.

- [x] В компактном интерфейсе проверить касания поворота, свойств, удаления
      и отмены. При открытии свойств фокус переходит к точным настройкам,
      после Escape возвращается на кнопку инспектора. Проверка в браузере
      не закрывает приёмку с TalkBack и VoiceOver.

### KUX11 — сброс локальной миссии

- [x] На 320×568, 390×844 и 844×390 проверить, что сообщение о локальном
      сохранении, кнопка сброса миссии и управление симуляцией не перекрываются.
      После отмены сброса чертёж и его ревизия остаются прежними.
