# Kinetic — завершение мобильного игрового опыта

Статус: PARTIAL. Спецификация продолжения от 2026-12-14 AEDT.
Приоритет: P0 для KUX07–KUX10, P1 для дополнительных удобств KUX11.
Родители: [KUX01–KUX06](mobile-ux.md), W01, W07, W11 и W15
[основного roadmap](../kinetic-studio.md). Эти ID декомпозируют оставшиеся
критерии существующих пакетов, а не создают второй backlog.

## 1. Исходное состояние и границы

В main реализованы выбор деталей с остатками, раскрываемые цели,
кадрирование, сенсорное редактирование, контекстная панель и Run/Pause.
Отметки ниже относятся к указанным сценариям. Первая миссия пройдена
на Pixel 11 Pro XL 2026-12-25. iPhone и слабый Android сняты
владельцем 2026-12-26, TalkBack пройден 2026-12-26. Игровой тест снят владельцем.
[История изменений, сбоев и повторных запусков](https://github.com/workbench-soft/workbench-soft.github.io/blob/fbea2def73f51e3417cb3867c6e0c0c661bc0fbe/specs/kinetic-studio/mobile-ux-follow-up.md)
сохранена отдельно.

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
- [x] При открытии свойств фокус переходит к нужному контролу; после
      закрытия возвращается в осмысленное место без потери выделения.
      Проверить клавиатурное управление.
- [x] Проверить те же действия с TalkBack. На Pixel 11 Pro XL поворот с TalkBack
      делает одну правку, 2026-12-26. VoiceOver на iPhone снят владельцем.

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

## 3. KUX08 — Первая миссия и непрерывность сенсорного редактирования (P0)

- [x] Добавить отдельный E2E именно для первой миссии кампании по маршруту
      нового игрока: открыть кампанию, первую миссию, выбрать доступную
      рампу/деталь из короткого ряда, поставить её, переместить одним пальцем
      и проверить новую позицию в сохранённом чертеже. Идентификатор миссии
      и доступную деталь получать из актуального campaign fixture; не
      подменять сценарий произвольной sandbox или relay-миссией.
- [ ] При касании выбранной для размещения детали видна привязка, при
      перемещении она следует за пальцем без скачка. Проверить на телефоне.
- [x] Отпускание над разрешённой
      точкой сохраняет ровно одну команду. Для уже добавленной детали
      отпускание сохраняет новую позу, а не только перемещает ghost.
      Проверять до/после подтверждения записи, перезагрузки и Undo/Redo.
- [x] Промах/недопустимое место не расходует запас; пользователь видит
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
- [x] Проверить точность захвата соседних и заблокированных деталей,
      сохранение предпочтений каталога.
- [x] Run/Pause/Resume, Edit/Reset и возврат из фонового режима сохраняют
      проект и ожидаемую позицию камеры. Проверять локальную кампанию и
      существующую совместную комнату отдельно; не менять progression rules.
- [x] Повторить на телефоне с системным переключением приложений.
      Проверено 2026-12-25 на Pixel 11 Pro XL (Android 17, Chrome 159): прогон
      уходит на паузу и продолжается, чертёж цел. В комнате вертикально и
      горизонтально на `0447c629`, локально на `7279796d`
      ([замеры](../../apps/games/docs/kinetic-w04-device-acceptance.md#result-record)).

Сценарий KUX05 остаётся дополнительным обязательным gate. Точки входа:
`pointer-touch.ts`, `pointer-edit.ts`, `part-drag.ts`,
`viewport-touch-resize.ts`, `placement-action.ts`, `part-hit.ts`,
`MissionPartRail.tsx`, `kinetic-mobile-ux-edit-loop.ts`.

Проверки первой миссии в Chromium используют реальный IndexedDB
для локального проекта и отдельную приватную комнату локального Worker.
В [mobile-ux](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49966092226/job/154012745212)
прошли перенос, сохранение после отпускания, reload, Undo/Redo, отмена
при смене ширины, втором касании и потере захвата. При обрыве связи
и отклонении устаревшей команды новая попытка использует актуальную ревизию.
После переноса Play должен сработать с первого касания.

Ближайшую деталь и повёрнутые границы проверяет `part-hit.test.ts`.
В первой локальной миссии на четырёх компактных размерах (ru/en)
у заблокированного шара доступны свойства, поворот и удаление запрещены,
ревизия не меняется. Сохранение настроек проверяет
[сценарий каталога](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49966092226/job/154012745553).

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
      Pixel 11 Pro XL измерен 2026-12-25 ([замеры](../../apps/games/docs/kinetic-w04-device-acceptance.md#result-record)).
      Слабый Android и iPhone сняты владельцем 2026-12-26, замеров нет.
      Осталось: сравнение с версией до изменений на Pixel.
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

### KUX09 — результаты CI

[Исходные замеры dd3e4f35](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49921836754/job/153862235952)
и [повтор fbea2def](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49965834685/job/154011915610)
содержат сырые выборки. Chromium 159.0.8154.6, SwiftShader, CPU ×4,
390×844, DPR 3, catalogue-order-v1. Для каждой пары качества и масштаба
взята медиана трёх p95 по 60 кадров. Из 18 комбинаций две вышли за порог
роста 10% по интервалу кадров или времени рендера с чтением буфера.

| Детали, качество, вид | Интервал RAF p95, мс  | Рендер и чтение p95, мс |
| --------------------- | --------------------- | ----------------------- |
| 30, high, fit         | 83,4 → 100,0 (+19,9%) | 78,6 → 95,3 (+21,2%)    |
| 100, low, fit         | 50,1 → 66,6 (+32,9%)  | 52,7 → 52,8 (+0,2%)     |

В 15 из 18 режимов повторный интервал RAF превышает 33,3 мс.
Для 240 деталей даже при low он составляет 116,7 мс в обоих видах.
Повторить два отклонения на одном устройстве по [протоколу](../../apps/games/docs/kinetic-render-quality.md#kux09-comparable-device-frame-evidence).
Для 100 деталей отдельно проверить планирование кадров, поскольку время
рендера почти не изменилось. Причина по двум разным CI-запускам не установлена.

[Первая миссия fbea2def](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49965834665/job/154011915786)
в трёх свежих контекстах Chromium, медиана / p95 в мс по KUX09_FIRST_CAMPAIGN_PROFILE:

- от выбора до готовности — 389,20 / 396,02;
- от переноса до подтверждённой записи — 159,91 / 162,10;
- от перезагрузки до готовности — 264,62 / 265,87.

Замеры включают ожидание Playwright и локальный Worker. По ним нельзя
подтвердить INP, отклик до первого видимого кадра, запуск на 4G или FPS телефона.

## 5. KUX10 — Реальная приёмка и публикация (P0)

- [x] Свежие mobile-ux, editor, authoring, collaboration и применимые
      Chromium/Firefox/WebKit checks зелёные на итоговой ревизии.
      Перепроверить ранее падавшие сценарии, исправить причину, не ослабляя
      asserts и publication gates. Пройти существующий набор Games checks
      и фактический Cloudflare deploy; Pages не является релизом Kinetic.
      Проверено 2026-12-25 на `9e52a353`, его код игр совпадает с
      опубликованным `0fcef9fd`: [пять наборов Chromium](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51706491727),
      [Firefox и WebKit](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51706494660),
      [инспектор](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51706497234),
      [доступность](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51706500035),
      [3D-физика](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51706503140),
      [Games и публикация](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51694635067).
- [x] На физических Android/iOS пройти KUX07–KUX09, включая portrait,
      landscape, системный Back, изменение системных панелей браузера,
      safe areas, экранную клавиатуру, потерю фокуса и возврат.
      Отдельно проверить TalkBack/VoiceOver, клавиатуру, масштаб/крупный
      текст, контраст и reduced motion по WCAG 2.2 AA.
      На Pixel 11 Pro XL пройдены portrait, landscape, Back, панели браузера,
      возврат, клавиатура в обоих положениях и TalkBack.
      iPhone снят владельцем 2026-12-26.
- **Снято 2026-12-25:** владелец решил 2026-12-25 не привлекать других людей,
  проверка не проводилась. Независимая проверка новым игроком: без помощи пройти первую
  миссию с добавлением, переносом, поворотом и запуском; при ошибке
  найти исправление или подсказку. Использовать действующий
  [C02 playtest protocol](../../apps/games/docs/kinetic-campaign-playtest.md),
  не подменять его агентским просмотром. Сохранять наблюдения без
  персональных данных; необъяснимые остановки/промахи возвращать в KUX07–KUX09.
- [x] Сверить фактический source marker опубликованного Games с SHA
      приёмки и выполнить безопасный production smoke. Зафиксировать
      main Checks, AutoHeal или точную причину отсутствия результата,
      deploy job, screenshot review, измерения и ручные шаги.
      Успешный старый deploy не доказывает новую версию.
      Проверено 2026-12-25, [запись приёмки](#kux10--приёмка-выпуска-0fcef9fd).
- [x] При реализации каждого среза обновить текущую спеку, repo docs
      и применимые девять языковых каталогов, архитектуру/гайд сайта
      через `feature-docs`; проверить parity и publication. Не публиковать
      будущие возможности как уже доступные. Поддерживать
      [status](08-status.md) и [реестр](11-task-register.md).
      DONE только при доказательствах всех применимых критериев.
      Проверено 2026-12-25: описание телефонного редактора добавлено на
      девяти языках в [#2761](https://github.com/workbench-soft/workbench-soft.github.io/pull/2761), проверка каталогов
      и [публикация сайта](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51715241292) прошли.

KUX10: переход из кампании к сохранённым чертежам позиционирует и фокусирует
заголовок раскрытия; соседние секции разделены каноническим отступом.
Тест требует доступный заголовок и сохраняет полную проверку axe. При
нарушении target-size дополнительно фиксируются clipping ancestors,
точки hit-test и скриншот. Полная приёмка остаётся OPEN.

### KUX10 — приёмка выпуска 0fcef9fd

Проверено 2026-12-25 на `0fcef9fd3fb9f30bdaaff270ca6513d9930138fe`.

- **Публикация:** [Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51694635067) прошёл все проверки. После
  выкладки сайт отдал этот же SHA в `release.json`.
- **Рабочая версия:** ночной прогон [51703139587](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51703139587) запустил
  одиннадцать наборов Kinetic, все прошли. Кампания, W04 и звук сверили SHA
  сайта до или после своих проверок.
- **AutoHeal:** результата нет, потому что на main не было упавших проверок.
- **Снимки:** состояния до KUX и в выпуске сняты локально из этих же
  исходников и [просмотрены](evidence/kux-before-after-0fcef9fd.webp).
  Найдены мелкие значки деталей в полоске и подпись цели под колесом,
  исправление в [#2759](https://github.com/workbench-soft/workbench-soft.github.io/pull/2759).
- **Измерения:** при скоростях 0,25×, 0,5×, 1× и 2× за 924 мс прошло
  14, 28, 56 и 111 тактов ([W07](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51703212627)).
- **Ручные шаги, не пройдены:** Android и iPhone, TalkBack и VoiceOver,
  первая миссия с новым игроком.

### KUX10 — Safari в симуляторе iPhone, 2026-12-25

Это данные симулятора: iPhone 17, iOS 26, настоящий Mobile Safari на
macOS-раннере GitHub, локальная сборка. Физический телефон и VoiceOver
они не заменяют, пункты выше остаются открытыми.

- **Больше не запускается:** workflow `kinetic-ios-safari.yml` удалён. Раннер
  часто не находился или работал медленно, и ни один прогон не прошёл целиком.
  Общие шаги остались в проверке на Android.
- **Прошло в прогоне [51743076023](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51743076023):** показ и скрытие панелей браузера,
  запуск первой миссии, кнопки в обеих ориентациях, установка, перенос,
  поворот и отмена в portrait, поиск деталей с экранной клавиатурой
  в portrait, уход в другое приложение во время запуска в комнате
  (portrait) и в локальном проекте.
- **Прошло в прогоне [51751721787](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51751721787):** поиск с клавиатурой и уход
  в другое приложение в landscape.
- **Найдено и исправлено:** пустая полоса под панелью [#2764](https://github.com/workbench-soft/workbench-soft.github.io/pull/2764), кнопки
  карточки результата [#2765](https://github.com/workbench-soft/workbench-soft.github.io/pull/2765), поиск уходил из вида над клавиатурой
  и страница увеличивалась [#2856](https://github.com/workbench-soft/workbench-soft.github.io/pull/2856), карточка результата мешала
  поставить следующую деталь [#2857](https://github.com/workbench-soft/workbench-soft.github.io/pull/2857). У каждого есть регрессионный тест.
- **Не подтверждено в Safari:** перенос, поворот и отмена в landscape.
  В [51751721787](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51751721787) после неудачного запуска для доски осталась узкая
  полоса, и перенос попал в кнопку запуска. Исправление из
  [#2857](https://github.com/workbench-soft/workbench-soft.github.io/pull/2857) проверено только в Chromium.
- **Причина не установлена:** в том же прогоне вторая отмена в portrait
  не сработала за 1,2 с. В [51743076023](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51743076023) она прошла. Теперь тест ждёт дольше.
- **Чем закончилось:** следующие прогоны [51758099127](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51758099127) и [51763127964](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51763127964)
  не дошли до меню. В первом упал локальный сервер, во втором раннер
  отдавал небольшие файлы по 24 с.

### KUX10-MENU — кнопки возврата и звука

На ревизии `846c83ffd` кнопка звука перекрывала «Назад» на 36 px
при ширине 390 px. Теперь кнопки занимают отдельные колонки.
В Chromium на 320×568, 320×640, 390×844, 768×1024, 844×390 и 1280×800
обе области нажатия составляют не менее 48×48 px с зазором 8 px.
Проверка `responsiveMainMenu` открывает панель громкости, закрывает её
через Escape и проверяет возврат фокуса сначала на кнопку звука,
затем после «Назад» на выбранный раздел.

После публикации сверить `/games/kinetic/release.json` и повторить
проверку на сайте. Приёмка на устройстве остаётся в KUX10.

### KUX10 — проверенные ревизии

- На `0abcd62763b7ae1e1a0e5c244f5e9c4d26684bdd` прошли все пять
  [сценариев Chromium](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49966092226),
  [Firefox и WebKit](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49966092143),
  [Games и публикация](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49966092267).
  На опубликованной ревизии проверены три касания, остаток деталей,
  заморозка страницы, перезагрузка на паузе и возврат в редактор.
- На `fbea2def` просмотрены снимки панели при 844×390 и размещения
  рампы при 390×844. Старт и приёмник видны. На опубликованной версии
  в Chromium с уменьшенным движением на ru/en при 320×568, 390×844,
  768×1024 и 844×390 axe не нашёл нарушений в пяти состояниях
  от начала миссии до точной настройки. Проверены правка позиции и угла
  без перетаскивания, поворот клавиатурой и возврат фокуса.
- После [#2549](https://github.com/workbench-soft/workbench-soft.github.io/pull/2549)
  и [#2550](https://github.com/workbench-soft/workbench-soft.github.io/pull/2550)
  [Games deploy](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49967712220/job/154018413037),
  release.json и метка страницы совпали на `5d38b3c0f2021e40f6871c26417a337d65564dab`.
  На продакшене в локальной кампании прошли три касания и отмена.
  При 200% и 400% в Chromium проверены раскрытие целей, доступность
  сброса и запуска, отсутствие горизонтальной прокрутки и проверка axe.
  При уменьшении окна с 390×844 до 390×360 видны поиск и закрытие
  каталога, фокус остался в поле поиска.
  [Проверки браузеров этой ревизии](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49967712143)
  учитываются отдельно от предыдущей полной матрицы.
- Отдельного результата AutoHeal в GitHub нет. Для ручной приёмки
  остаются физические устройства, TalkBack/VoiceOver и независимый C02.
  Проверка нагрузки и восстановления живых комнат идёт отдельно по W15.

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
  This historical run predates the mobile changes above.

## 6. KUX11 — Дополнительная эргономика (P1)

Брать после KUX07–KUX10 и только при подтверждённой необходимости
наблюдениями. Не раздувать интерфейс.

- [x] До двух рядов управляющих кнопок в компактном режиме, включая
      контекстные действия, если они находятся в общей панели. Редкие
      команды — в явном меню.
      Убирать визуальные дубли, но не отключать функцию и не превращать
      основные действия в скрытые длинные жесты.
- [ ] Проверить доступность частых действий одной рукой.
- [x] Проверить понятность статусов: ошибка размещения, потеря связи,
      ожидание сохранения и результат симуляции. Убирать только дубли
      успешных/технических статусов; блокирующая причина и доступное
      восстановление остаются видимыми. Сообщения не закрывают точку захвата.
      Проверено 2026-12-24 на экране 390×844: при наложении названа мешающая
      деталь, сохранение показывает ожидание ответа комнаты, при обрыве видно
      «Reconnecting…» в шапке и над запуском, Run недоступен. Правка, сделанная
      до обрыва, подтверждается после возврата связи.
- [x] Проверить наличие простого без-drag пути (выбор и tap-to-place,
      точное положение/поворот через доступные контролы). Улучшать только
      обнаруженные пробелы; не дублировать имеющийся Inspector.

### KUX11 — automated acceptance slice (PARTIAL, 2026-12-14)

- Browser geometry evidence on `2fba439b`: mobile-ux shard in run `49335580276` passed. At 320×568 the shared panel had two rows with the context toolbar docked in one row; at 390×844 and 768×1024 the panel and floating toolbar each had one row; at 844×390 the panel had one row and the floating toolbar two. Every measured context-button gap was 8px; context actions retained 48px targets and accessible names. The smoke checks combined `#panel-controls` rows whenever context actions are docked.
- `kinetic-mobile-ux-edit-loop.ts` exercises tap-to-place without dragging across the compact viewport matrix. Existing `placement-preview.test.ts`, `feedback-model.test.ts`, `save-status.test.ts` and `delivery-check-feedback.test.tsx` cover placement rejection reasons, connection state, pending/confirmed saves and simulation delivery outcomes.
- The context-positioner already treats `#notice` as a blocker; regression tests now assert that visible placement/recovery notices are collected as blockers and that the context toolbar avoids them.
- These are automated checks, not evidence of comfortable one-hand reach on a physical phone or clear copy to a new player. Physical Android/iOS, assistive technology, independent playtest, status-copy usability review and full KUX10 acceptance remain OPEN; KUX11 stays PARTIAL.

### KUX11 — сброс локальной миссии

- [x] На 320×568, 390×844 и 844×390 проверить, что сообщение о локальном
      сохранении, кнопка сброса миссии и управление симуляцией не перекрываются.
      После отмены сброса чертёж и его ревизия остаются прежними.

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
