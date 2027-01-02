# 08 — Актуальный статус реализации

Срез 2026-12-03. Это ledger доказательств, не заявление о завершении
полного пакета. Исторический baseline в master spec сохраняется.
Изменения после этого среза добавлять с ID задачи, PR, test/deploy
evidence и незакрытыми критериями. Статусы PARTIAL, OPEN, VERIFIED;
VERIFIED относится только к указанному vertical slice.

## PRG04-R4 и PRG04-R5 — восстановление меню (2027-01-02)

[PR #3087](https://github.com/workbench-soft/workbench-soft.github.io/pull/3087)
и [PR #3088](https://github.com/workbench-soft/workbench-soft.github.io/pull/3088)
проверены на сайте Games в сборке `2de4b08b`. В Chromium 390×844 в обе
таблицы IndexedDB добавлены по одной корректной и одной повреждённой записи.
На `8f4be87d` после перезагрузки исчезали кнопка продолжения и все кампании.
Теперь кнопка доступна, видны пять кампаний, в Gravity засчитана одна победа
из 46. Все четыре записи остались в базе. При отключённом признаке сети
следующая миссия Roll then rest открылась в локальном редакторе.

Прошли десять изолированных тестов двух хранилищ. Проверка меню не охватывает
перенос комнаты между Worker, нагрузку и завершение процесса ОС телефона.

## PRG04-R2 и PRG03 — переименование и аварийное восстановление (2027-01-01)

[PR #3082](https://github.com/workbench-soft/workbench-soft.github.io/pull/3082)
опубликован на сайте с меткой `8f4be87d`. В прежней сборке `169dde0b`
переименование в Gravity на такте 22 возвращало игрока в редактор.
Шесть изолированных тестов хранилища прошли, в том числе откат обеих записей
при сбое и защита от устаревшей версии.

В Chromium 390×844 проверены первые миссии Gravity, Depth, Workshop, Logic
и Master. После переименования через меню и перезагрузки сохранились новое
имя, пауза, чертёж и содержимое контрольной точки с обновлённой ревизией.
После Play идентификатор попытки остался прежним.

В двух отдельных запусках после автоматического сохранения команда CDP
`Page.crash` завершила процесс вкладки. Браузер подтвердил оба сбоя.
При открытии того же адреса в новой вкладке Gravity восстановилась на такте
126, Depth на такте 240. Записи попытки и чертежа в IndexedDB совпали
с данными до сбоя. Обе попытки продолжились с прежним идентификатором.
Остаются проверки завершения процесса на телефоне и миграции комнаты.

## PRG03-L1 — пауза во время запуска (2027-01-01, PARTIAL)

[PR #3080](https://github.com/workbench-soft/workbench-soft.github.io/pull/3080)
опубликован на сайте с меткой `169dde0b`. На `74bc076f` сигнал паузы сразу
после запуска терялся в Gravity и Depth. В мобильном режиме Chromium
390×844 на новой версии проверены первые миссии Gravity, Depth, Workshop,
Logic и Master. Два события паузы и возврат в том же вызове после Play
дали одну паузу. После перезагрузки совпали запись IndexedDB и чертёж.
Продолжение сохранило идентификатор попытки и увеличило номер такта.
Сброс вернул исходный чертёж.

В Gravity прошла заморозка через CDP. В Depth браузер не передал событие
заморозки и оставил вкладку видимой. При явной отправке события freeze
игра приостановилась на такте 154 и восстановилась после перезагрузки.
Нужна проверка на телефоне.

## PRG04-R1 — возврат в мастерскую после удаления комнаты (PARTIAL)

[PR #3078](https://github.com/workbench-soft/workbench-soft.github.io/pull/3078)
вошёл в main на `74bc076f`. После удаления владельцем или ответа 410
игра убирает комнату из недавних проектов и сохранённых маршрутов кампаний.
На Android сохраняется возврат к другому чертежу. Ошибки 403 и 503
оставляют маршруты на месте. До исправления падали два теста. После него
прошёл 21 изолированный тест с имитацией IndexedDB и данными для тестов.
На сайте два браузерных клиента подключились к временной комнате.
Гость после перезагрузки вернулся к паузе. После удаления комнаты владельцем
гость получил HTTP 410 и запись последней комнаты исчезла. Этот ручной
прогон вне Actions не входит в плановую нагрузочную проверку. Для дальнейших
сетевых проверок использовать [регламент квоты](../kinetic-room-quota.md).

## W15 — независимая приёмка выпуска 0fcef9fd (2026-12-25, PARTIAL)

Проверял агент, который не писал этот код. Полный выпуск не принят.

- **Выпуск:** маркер сайта, проверки и рабочие сценарии совпали на одном SHA
  ([запись](mobile-ux-follow-up.md#kux10--приёмка-выпуска-0fcef9fd)).
- **Закрыто:** #399, #400, #401, #402, #404 и #405, доказательства в комментариях.
- **Найдена ошибка:** в пошаговом режиме сохранённая правка после обрыва
  связи возвращалась отклонённой. [#2758](https://github.com/workbench-soft/workbench-soft.github.io/pull/2758) работает на сайте с
  выпуска `793fc49b` ([Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51715211362)).
- **Добавлена проверка:** аварийная остановка Worker с 2, 4 и 12 игроками,
  [#2760](https://github.com/workbench-soft/workbench-soft.github.io/pull/2760). Прежняя была удалена вместе с профилями.
- **Нужны устройства:** #381, #382, #386, #389, #391, #1629.
- **Закрыт после приёмки:** #380, точные детали в 34 миссиях ([#2775](https://github.com/workbench-soft/workbench-soft.github.io/pull/2775)) и звук материалов ([#2791](https://github.com/workbench-soft/workbench-soft.github.io/pull/2791)).
- **Закрыт после выкладки:** #1637, все детали каталога работают в 3D ([#2821](https://github.com/workbench-soft/workbench-soft.github.io/pull/2821)–[#2824](https://github.com/workbench-soft/workbench-soft.github.io/pull/2824), [Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51753214814) на `f673be53`).
- **Нужны код или тесты:** #385, #1630.
- **Решено владельцем 2026-12-25:** сохранение раз в 30 с после 450 быстрых за сутки
  принято (#403), генератор со стенами делаем (#1630).
- **Код готов, нужны устройства или рабочая версия:** #379, #387, #388, #390, #392,
  #403, #406, #407, #408.
- **Без других людей (закрывает #383):** владелец решил 2026-12-25 не привлекать участников. Плейтесты,
  вычитка носителями, сравнение графики и матч с людьми сняты, они не проводились.
- **Итоговая приёмка:** #393 ждёт всех остальных.

## KUX01–KUX06 — мобильный редактор (PARTIAL)

- KUX03 — на 320×568 стартовый шар виден под заголовком целей. На 844×390 приёмник свободен от кнопки сброса. KUX08 проверяет размещение за три касания и отмену без расхода запаса. Проверено в Chromium на первой локальной миссии.
- KUX07 — Панель действий учитывает границы детали, старта и приёмника на поле. Браузерный сценарий проверяет перенос после Reset, оба направления поворота и повтор удаления после Undo. Ручная приёмка остаётся открытой.

- [#1966](https://github.com/workbench-soft/workbench-soft.github.io/pull/1966)
  добавляет отдельные области для панелей, сворачиваемые цели и соединение
  деталей касанием. [#1967](https://github.com/workbench-soft/workbench-soft.github.io/pull/1967)
  уточняет обработку жеста и сохраняет доступ к полю на узком экране.
- [#1968](https://github.com/workbench-soft/workbench-soft.github.io/pull/1968)
  меняет значок перезапуска и начинает показ целей на телефоне с компактной шапки.
- [Chromium mobile-ux](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49105233014)
  прошёл на пяти размерах. Локальная проверка Axe на 390×844 прошла для
  Parts и Inspector. Ручная приёмка на Android и iOS и тест с новым игроком
  остаются открытыми.

### 2026-12-14 AEDT — продолжение KUX (PARTIAL)

- [#1982](https://github.com/workbench-soft/workbench-soft.github.io/pull/1982), [#1984](https://github.com/workbench-soft/workbench-soft.github.io/pull/1984), [#1987](https://github.com/workbench-soft/workbench-soft.github.io/pull/1987), [#1992](https://github.com/workbench-soft/workbench-soft.github.io/pull/1992) и [#1993](https://github.com/workbench-soft/workbench-soft.github.io/pull/1993) смержены: компактный ряд деталей, direct placement, захват и кадрирование, упрощённый HUD, общий Run/Pause и раскрытие подсказок.
- [Games 49220804417](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49220804417) — проверки и deploy successful на `255732ab780e4b4966d15cda7b7741bee6d31f37`. [Mobile UX](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49220804401/job/151421754703) прошёл; другие browser shards (editor/authoring/collaboration) и [Firefox/WebKit](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49220804395) на том историческом срезе не прошли. Перепроверять новые результаты; свежая live-проверка и отдельное доказательство AutoHeal здесь не получены.
- KUX07 — PARTIAL: [#2002](https://github.com/workbench-soft/workbench-soft.github.io/pull/2002)/[#2005](https://github.com/workbench-soft/workbench-soft.github.io/pull/2005) реализуют контекстные действия и пространственные позы; [#2009](https://github.com/workbench-soft/workbench-soft.github.io/pull/2009), [#2010](https://github.com/workbench-soft/workbench-soft.github.io/pull/2010), [#2011](https://github.com/workbench-soft/workbench-soft.github.io/pull/2011) и [#2149](https://github.com/workbench-soft/workbench-soft.github.io/pull/2149) добавляют browser geometry evidence. Приёмка на физических устройствах остаётся открытой.
- KUX09 — PARTIAL. [Три повтора на 30, 100 и 240 деталях и профиль первой миссии](mobile-ux-follow-up.md#kux09--результаты-ci) получены. В двух режимах рост p95 выше 10%. Нужны замеры на Android и iPhone.
- KUX10 — PARTIAL. [Проверки браузеров, Games и опубликованных версий](mobile-ux-follow-up.md#kux10--проверенные-ревизии). Открыты физические устройства, C02, внешняя проверка AutoHeal и нагрузка живых комнат.
- KUX11 — PARTIAL: в локальной миссии Chromium проверены зазор от 8 px между сообщением, сбросом миссии и управлением симуляцией на 320×568, 390×844 и 844×390 и отмена сброса без изменения чертежа.
- KUX11 — PARTIAL: лимит рядов компактной панели и контекстных действий, цели 48px, gaps 8px, tap-to-place, тексты сохранения/соединения/результата и collision с status notice покрыты browser/unit tests. Управление одной рукой на физическом телефоне и проверка понятности сообщений новым игроком остаются открытыми; см. [KUX11 evidence](mobile-ux-follow-up.md#kux11--automated-acceptance-slice-partial-2026-12-14).

- KUX08 — PARTIAL: [#1997](https://github.com/workbench-soft/workbench-soft.github.io/pull/1997), `af17086a`, исправляет старт и завершение touch/drag, добавляет E2E первой миссии; добавлен отдельный локальный сценарий. Первый Games run 49236908207 failed; browser run отменён новым main. [#1999](https://github.com/workbench-soft/workbench-soft.github.io/pull/1999) устраняет независимые lint-ошибки рендера. В [#2294](https://github.com/workbench-soft/workbench-soft.github.io/pull/2294) проверены прерывания жестов. На опубликованной версии `b1c1c379` локальная первая миссия прошла заморозку страницы Chromium, восстановление попытки из IndexedDB и сброс без изменения чертежа. Браузерные тесты проверяют центр и масштаб после перезагрузки на паузе локально и в общей комнате. Физическая приёмка остаётся открытой.

## W12 / P04, C04 — бюджеты соединений в custom missions (2026-12-11 AEDT)

- [#1730](https://github.com/workbench-soft/workbench-soft.github.io/pull/1730): черновик принимает мастерскую с соединениями, хранит
  `solutionWires` и бюджет по видам (wires, transmissions, ropes, springs,
  welds, hoses). Попытка несёт `wires`, `verifyCustomPublication` их
  проигрывает. Черновики и ревизии без соединений сохраняют revision ID.
- [#1735](https://github.com/workbench-soft/workbench-soft.github.io/pull/1735): автор захватывает мастерскую с соединениями и может поднять
  бюджет каждого вида; тексты на 9 языках.
- [#1732](https://github.com/workbench-soft/workbench-soft.github.io/pull/1732): 44 px цель у вложенных summary, community acceptance снова
  проходит.
- Player PR: игрок соединяет детали в пределах бюджета; checkpoint,
  recovery, экспорт и remix сохраняют соединения. Nearby search работает
  только для попыток без соединений.
- PARTIAL: ручная проверка на устройстве и screen reader не проводилась.

## W01 / E04, W07 / U04 — timing и recovery (2026-12-07 UTC)

- [#1164](https://github.com/workbench-soft/workbench-soft.github.io/pull/1164):
  first paused snapshot у viewer больше не скрывается индикатором SAVING.
  Права viewer на Run/Pause/Reset/Step/speed не расширены.
- [#1170](https://github.com/workbench-soft/workbench-soft.github.io/pull/1170),
  [#1177](https://github.com/workbench-soft/workbench-soft.github.io/pull/1177):
  общий physics callback 33 ms, максимум 8 fixed ticks за callback, публикация
  примерно 15 Hz, sustained overload 30 callbacks. Локальный и серверный
  режимы используют одинаковый fixed timestep; cap parity и восстановление
  сохраняют точные tick, timing, live state и checkpoint.

Evidence для main SHA `488b46026fbf10752606e1c0533844f050a6f3b5`:

- [Games 47825103235, check (games) 146649491645](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47825103235/job/146649491645):
  670 test files, 3583 tests passed, lint 0 errors. Edge check и deploy прошли.
  Весь workflow не green: отдельный site-lint завершился ошибкой форматирования.
- [W04 browser engines 47825103210](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47825103210):
  Firefox и WebKit success.
- [Browser quality 47825103120, job 146649325116](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47825103120/job/146649325116):
  `kinetic-run-controls` passed. Измерения (speed, elapsedMs, ticks):
  (0.25, 963, 14), (0.5, 960, 28), (1, 964, 57), (2, 958, 115),
  (0.5, 960, 28). При 2× ожидается 114.96 ticks; исходный допуск сохранён.
  Recovery suite passed: lost ACK, immutable reload replay, stale control/run,
  winning replay, local IndexedDB failure. Transport recovery passed.
  Полный browser workflow failed позже на скрытом idle placement status;
  [#1184](https://github.com/workbench-soft/workbench-soft.github.io/pull/1184)
  обновляет browser acceptance компактного инспектора, повторный полный
  результат ещё не подтверждён.
- [Games deploy 146650610104](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47825103235/job/146650610104):
  Cloudflare version `6b5fb4be-c564-4194-9dd1-d25daae4f4ec`.
  Live release smoke на games.workbench-soft.com подтвердил точный SHA,
  HTTP, assets, два WebSocket, resume, recovery с 2/4/12 подключениями.
  Это production smoke, не независимый стресс-тест реальных устройств.
- [Pages 47825103134](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47825103134):
  build success, checks failed, deploy skipped. Не считать Pages релизом.

W01, W04, W07 остаются PARTIAL. Не закрыты sustained capacity/CPU budget
в production, весь browser quality, independent real-device acceptance
и остальные критерии соответствующих пакетов. Дальнейший release gate
repair: #1183, #1184, #1191 (merged; результаты их CI не заменять
доказательствами от #1177).

## Подтверждённые изменения

| PR   | Задачи  | Проверенный результат                                                           |
| ---- | ------- | ------------------------------------------------------------------------------- |
| #356 | U03     | Точный ввод позиции/угла, выбор отдельной связи                                 |
| #359 | N02/U03 | Изолированное удаление детали и связи                                           |
| #363 | U02/E01 | Preact library, live search, категории, доступность, keyed controls             |
| #364 | E04/U04 | 120 с суммарного активного времени, pause исключён, reset/edit обновляют бюджет |
| #366 | U03/E01 | Preact selection и физические свойства, сохранение focus/expanded state         |
| #368 | A01/U03 | Горячие клавиши только на canvas, сохранённый opt-out                           |
| #369 | U03/N02 | Preact connection picker, сброс выбора удалённой другим игроком связи           |
| #371 | U03/N02 | Preact precise form, refresh незавершённого ввода после удалённой правки        |
| #373 | U04/E04 | Preact transport, server phase, Resume, timeout, keyboard parity                |

PR #359–#373 merged; Games и Kinetic browser quality прошли для этих
проверенных PR. Production Games deployment #373: main SHA
a1c5157b1a3285dc6b30797fd9802daedbee38c1, run 47041333404 success;
Pages run 47041333603 success. #371: Games run 47039895919 deploy success.
CI подтверждает сборку и deployment, не заменяет live smoke на реальных
устройствах. Не объявлять все критерии релиза выполненными.

### Последующие подтверждённые slices

- #375 (N02): server-side per-part edit preconditions для drag/nudge/rotate/precise.
  Merged; Games 47046741511 и Pages 47046741517 success. Legacy clients могут
  не передавать base; полноценные receipts, права и history не готовы.
- #409 (PRG-S01): room record schema v1, validation, legacy backup/migration,
  atomic legacy mirror. Merged; Games 47047440932 и Pages 47047440926 success.
  Это сохранение текущей конструкции/level/rev/won, не всего PRG01.
- #411 (U02): Preact favorites и recent (12 типов), локальное сохранение,
  фильтры и reload regression. Merged; Games 47047157541 и Pages 47047157460 success.
- #413 (C05/W11): stable series boundaries, сохранение mission draft при remote
  updates. Merged; Games 47047910567 и Pages 47047910503 success.
- #414 (PRG-S02): serialized operations, staged edits, commit before broadcast,
  failure handling и durable victory. Merged; PR Games 47048072852 и browser
  47048072983 success; push Games 47048410426 (deploy job) и Pages 47048410531 success. Нет полной idempotency/receipts/identity/history.

- #416 (E01/W11): Preact mission jump, connected state, controlled draft and focus.
  Race в browser smoke исправлен ожиданием authoritative mission и native max.
  Merged; Games 47049023426 и browser 47049023551 success;
  Games 47049384333 (deploy job) и Pages 47049384375 success.

### Проверенные slices после #416 (2026-12-03)

- #418 (PRG-S08): resume last connected room, explicit invite priority, new workshop.
  Merged; Games 47050355563 и Pages 47050355572 success.
- #422 (U03): configurable grid snap; Games 47050044324 success.
- #423 (U02): desktop library drag/drop; merged, PR checks passed. Push Games
  47061701972 cancelled by subsequent changes; cumulative deployment #449 succeeded.
- #425 (PRG-S02): versioned durable edit receipts and revision preconditions;
  Games 47051317304 success.
- #429/#430/#434 (PRG-S03): participant registry, scoped membership cookies,
  identity restoration; Games 47051764026, 47056037674, 47056613141 success.
- #436 (PRG-S02/S03): receipts bound to authenticated participant;
  Games 47056690020 success.
- #443/#445 (PRG-S03): private owner bootstrap, single-use role invitations,
  durable roster/revocation; Games 47059175582, 47060691244 success.
- #428 (E01/C05): Preact mission selector; Games 47061335237 success.
- #449 (E01/U04): Preact objectives, accessible goal progress, local hint
  disclosure; Games 47061750863 success.
- #451 (E01/V03): persistent Preact sound settings; Games 47065693697 success.
- #453 (E01/A01): Preact keyboard preferences; Games 47065971051 success.
- #456 (E01/U01): Preact view tools, camera and link mode; Games 47067747246 success.
- #460 (E01/C05): Preact victory and role-aware next mission; Games 47068333558 success.
  Supersedes #458 after integration conflict.
- #461/#463 (E01/U03/U04): Preact placement, nudge, rotate, duplicate/delete,
  position outputs and live signal status. Both PR checks passed; #461 push
  cancelled, cumulative Games 47072005377 success.
- #466 (E01/U04): Preact connection actions, counts, warnings, viewer guards;
  Games 47074240139 success.
- #469 (E01/W11): Preact device campaign progress and part budget;
  Games 47074957216 success. Supersedes #468.
- #471 (E01/A01): Preact connection status, participant count, notices;
  Games 47076671361 and Pages 47076671235 success.

- #473/#480 (E01/A01): typed feedback cleanup, migration audit and observer
  simulation parity; merged. Games 47077983745 success; #480 push cancelled,
  subsequent cumulative Games 47080799312 success.
- #477 (PRG-S03/E01): private workshop UI, invites, roster and revoke;
  Games 47079221960 and Pages 47079221864 success. Supersedes #447.
- #450 (PRG-S04): IndexedDB single-flight storage and multi-tab exclusion;
  Games 47080799312 and Pages 47080799448 success.
- #482/#484 (PRG-S04): validated snapshot revisions, persist-before-send,
  receipt plus snapshot settlement and exact envelope replay after lost ack;
  Games 47081590030 and 47082574668 success; browser dropped-ack test passed.
- #486/#487 (PRG-S04/S08): accessible save status and durable rejected drafts;
  Games 47084282194 and 47085092727 success.
- #489 (PRG-S04/S08): explicit safe draft retry; merged, PR Games 47086693676
  and browser 47086693748 success. Production verification pending at this cut.

All listed slices are merged. CI/deploy evidence does not replace manual
device acceptance. E01, W07, W09 and PRG01 remain partial.

Полный реестр 25 issues и зависимости: [11-task-register](11-task-register.md).
Ни один открытый parent issue не закрывается по этому срезу.

### W07 / U02 — library discovery (VERIFIED slice, 2026-12-05 AEDT)

[PR #817](https://github.com/workbench-soft/workbench-soft.github.io/pull/817)
merged and deployed as `3ee6b27918284da9428d9bfef990a594327ee162`.
The [release evidence](evidence/w07-library-discovery-3ee6b279.json) records final
head CI, the actual Games deploy job, exact-source production W07 and associated
regressions, artifact digest, all 14 reviewed library screenshots and the real
100-part / 99-link exported file.

All 125 catalogue kinds have curated material/purpose/synonym discovery, native
About controls, visible dimensions and mission availability reasons. Keyed
controls retain focus, scroll and favorites/recent state. The same-runner search
p95 changed from 23.3 to 22.3 ms; the live production query p95 was 31.4 ms.
A synthetic 256-row DOM mount took 41.9 ms in production acceptance. That fixture
clones DOM, not catalogue functionality or Preact commits. Native nonvirtualized
controls remain appropriate at the measured catalogue size.

This evidence applies to the released library slice. The subsequent accessibility
change exposed an unreadable selected-card backplate in forced-colors screenshots;
its correction remains under final visual acceptance. Placement, endpoints,
arrange tools, simulation/trace/replay integration and physical-device/manual
accessibility gates remain separate unfinished W07 work.

### W07 / U03–P03 — clipboard and complete project workflows (VERIFIED slice, 2026-12-05 AEDT)

[PR #811](https://github.com/workbench-soft/workbench-soft.github.io/pull/811)
merged as `881da56d3f39ead568f0b4f9a8b598a532807bc2`. Its final head `d557823`
passed 411 files / 2,385 tests, app/Worker types, lint, formatting, architecture,
build and the complete hosted browser suite. The actual Games deployment and
exact-source production W07, W10, W03, W04, campaign, V2 and corpus checks passed.
The [release report](evidence/w07-fragments-881da56d.json) records each run,
artifact digest, measured costs, exact source and acceptance boundary.

Native clipboard/fallback, async cancellation, lost acknowledgements with
capability loss, author-isolated history and local persistence were exercised.
The browser constructed equivalent connected 30-part machines with keyboard and
touch controls, then saved/exported/imported/restored/reloaded a 100-part scene
and copied/undid its group. The actual downloaded export contains 100 parts and
99 links. Production screenshots of native paste, landscape controls and the
restored 100-part scene were visually reviewed after ZIP digest verification.

The entry script grew by 5,371 gzip bytes (3.733%) over the group-action release,
with no dependency added. Local 100-part admission p95 was 0.442 ms; production
browser insertion p95 was 193 ms and the full save/export/import/restore/reload
flow took 1,763 ms. These measure different scopes; neither establishes physical
device input latency. W07 remains **PARTIAL** for the remaining library/placement,
endpoint/rotation/alignment, Step/speed/trace/replay and manual device gates.

### W07 / U03 — atomic group duplication and deletion (VERIFIED slice, 2026-12-05 AEDT)

[PR #810](https://github.com/workbench-soft/workbench-soft.github.io/pull/810)
merged as `07bd79fdcd7a8c6dfd68d74e381e0a182bb1e08e` after all required PR
gates passed at final head `3b5f3cabd940df7b6bbf1c9c952540a5675c7518`.
The Games deployment job and its **Deploy the games** step succeeded for that
merge source; Cloudflare Worker version `e4ce8b8a-71b6-4099-8a5a-28a5010a8128`.
Exact deployed-source W07 and W10 production acceptance and screenshot review
passed. This verifies the group-action slice;
[W07 / #385](https://github.com/workbench-soft/workbench-soft.github.io/issues/385)
remains **PARTIAL**.

| Gate                              | Successful evidence                                                                                                                |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Games checks                      | [47338838840](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47338838840) — passed                        |
| Pages checks                      | [47338838704](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47338838704) — passed                        |
| Browser acceptance                | [47338838801](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47338838801) — passed                        |
| Games deployment                  | [47339787730 / 145065259531](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47339787730/job/145065259531) |
| Main Pages checks                 | [47339787836](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47339787836)                                 |
| Live W07 editor acceptance        | [47340149353 / 145065636622](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47340149353/job/145065636622) |
| Live W10 local-project acceptance | [47340149382 / 145065641836](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47340149382/job/145065641836) |

Deployment-validation jobs
[145065586726](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47340149353/job/145065586726)
and [145065586956](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47340149382/job/145065586956)
selected the successful Games deployment above. Both production scripts verified
the live release marker before and after acceptance against
`07bd79fdcd7a8c6dfd68d74e381e0a182bb1e08e`.

Regression runs also passed:
[W04](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47340149330),
[campaign](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47340149396),
[W03](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47340149192),
[V2 live](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47340149610)
and [V2 corpus](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47340149315).

The final-head browser archive
[15843136722](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47338838801/artifacts/15843136722)
contains 56 PNGs. Ten group-action views were reviewed with no blocking visual
issue found. The production archive
[15842578020](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47340149353/artifacts/15842578020)
contains 55 PNGs and its digest was verified. Nine group-action/recovery views
were reviewed across desktop, mobile, tablet and short layouts with no blocking
visual issue found. Screenshot review does not establish physical-device or
manual accessibility acceptance.

This slice starts from `098c0fd8faaf65048d3afc9edd68e5846723e018`, after the
verified translation (#793) and author-history (#798/#803) releases. W05 software
is complete with C02 human playtests outstanding; W06 is verified. Code inspection
identified the next W07 gap: group Duplicate/Delete buttons and handlers were
explicitly disabled. The separate local-project work in PR #800 merged as
`3a8d5411033aba93b54709d9944c3a6a35e7297e` during implementation. This slice reuses
its saved-revision adapter for local group actions and preserves its recovery
boundaries instead of creating another local storage system.

The final integration includes current main through `b28426d`, including W08
simulation audio from #805. The combined architecture gate retains both the audio
and local-group browser helpers; local group saves retain the audio lifecycle.
The merge preserved later Paint updates and W08 release documentation through
`a4dfb8b`; its complete `apps/games` tree matches the tested final PR head.

The additive `group-actions` capability provides two authoritative commands:
`duplicate-parts` preserves relative poses, instance settings and internal link
records under new IDs; `delete-parts` removes the selected parts and every incident
link. Both validate the complete selection. In shared rooms, design, revision,
receipt and one author-history entry commit together; local projects save one
project revision through their existing recovery system. Existing
edit/storage/blueprint/replay versions remain unchanged. Native Inspector buttons
and canvas deletion shortcuts share guards. In shared rooms, copy selection waits
for durable acknowledgement plus authoritative state; in local projects it waits
for a successful save and completed design application. Neither completion
overrides a newer intentional selection.

Focused coverage includes complete limits and invalid-payload rejection, exact
link restoration, server restart and failed writes, author conflicts, capability
loss, lost copy acknowledgement, keyboard/touch controls and responsive layouts.
Final-head integrated verification passed **383 files / 2,294 tests**, client and
Worker TypeScript checks, strict lint, repository formatting, architecture gates
and the production build. The local-project path has explicit post-save selection
and saved-revision recovery coverage. Browser acceptance passed in the full CI
suite and is included in the existing W07/W10 production runners. Local browser
execution was unavailable because the pinned Chromium download was blocked in
this workspace.

Compared with Kinetic source at `b28426d`, the entry script grows from 529,323 to
539,850 bytes (+10,527; 1.99%); gzip grows from 141,068 to 143,876 bytes (+2,808;
1.99%), measured with Python gzip level 9 and `mtime=0` for both builds.
No dependency or lockfile changes are introduced. A Node 24.22.3 preflight
sample of 120 selected parts with 60 internal wires, copied to the 240-part limit,
measures median 1.14 ms and p95 1.65 ms across 100 samples after 20 warm-up calls.
These are local build/domain measurements, not physical-device latency results.

Machine-readable details:
[group-action release evidence](evidence/w07-group-actions-07bd79fd.json).
User behavior and recovery are described in
[group action controls](../../apps/games/docs/kinetic-editor-group-actions.md).

W07 remains **PARTIAL** for clipboard, endpoint/rotation/alignment tools, remaining
library discovery, simulation step/speed/trace/replay, full project scenarios,
physical devices, manual accessibility and actual browser zoom acceptance.

Earlier release entries below describe their historical scope. The newest W07
entry and the current remaining-work table describe the current status.

### W07 / U03 — persisted author-specific Undo/Redo (VERIFIED slice, 2026-12-04 AEDT)

[PR #798](https://github.com/workbench-soft/workbench-soft.github.io/pull/798) merged after all checks passed
at final head `860a496c252cb1a2534da329ce0bbd8639879339`. The merged and deployed source
is `ec55c3145593f72750a21630b29f1e9d0d63c3e0`; Cloudflare Worker version
`a6cd2b4f-e8c1-42ee-8f2c-ec3d20116cba`. The Games deployment job and its
**Deploy the games** step both succeeded. Final-source production checks and
screenshot review passed. This verifies the author-history slice;
[W07 / #385](https://github.com/workbench-soft/workbench-soft.github.io/issues/385) remains **PARTIAL**.

| Gate                                                      | Successful evidence                                                                                                                                                                                                             |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Final PR Games types, tests, lint, architecture and build | [47330554841 / 145032795360](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47330554841/job/145032795360)                                                                                              |
| Final PR Edge and repository formatting                   | [Edge](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47330554841/job/145032795000), [site-lint](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47330554841/job/145032795274) |
| Final PR Pages checks and build                           | [checks](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47330554912/job/145032794336), [build](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47330554912/job/145032794958)   |
| Full desktop/mobile browser suite                         | [47330554840 / 145032795091](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47330554840/job/145032795091)                                                                                              |
| Actual Games deployment                                   | [47331369373 / 145036209266](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47331369373/job/145036209266)                                                                                              |
| Main Pages workflow — publication jobs skipped            | [47331369442](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47331369442)                                                                                                                              |
| Live W07 editor acceptance                                | [47331655966 / 145036631002](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47331655966/job/145036631002)                                                                                              |
| Live V2 regression                                        | [47331656055 / 145036599259](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47331656055/job/145036599259)                                                                                              |
| Live campaign regression                                  | [47331655970 / 145036547281](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47331655970/job/145036547281)                                                                                              |
| Live W04 regression                                       | [47331656018 / 145036546394](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47331656018/job/145036546394)                                                                                              |
| Live W03 friction-clutch regression                       | [47331656087 / 145036618797](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47331656087/job/145036618797)                                                                                              |
| 1,000-seed V2 corpus                                      | [47331655974 / 145036547179](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47331655974/job/145036547179)                                                                                              |

W07 deployment-validation job `145036546534`
selected Games deployment `47331369373`. Its production job checked
out the exact deployed source and verified the live release marker before and
after all editor flows using unique, uncached probes. V2 and W03 selected the
same deployment and passed before/after identity checks. Campaign independently
confirmed the checkout, deployment run and both live probes, with 115 curated
and 195 authored missions. W04 ran from the same source without independent
marker probes. The Node corpus verified **1,000 distinct seeds / 14,229 cases**
with no failures; it is not a live-browser probe.

Scope: Undo/Redo for authenticated placement, part position/rotation/settings,
deletion, link/unlink/disconnect and atomic group translation. The bottom editor
bar and Inspector expose guarded controls, retained counts and unavailable
reasons. Canvas-only Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z and Ctrl+Y preserve native text
undo and the existing shortcut preference. Buttons recheck their rendered
target before sending; a stale callback cannot silently target another step.

The additive `undo-redo` capability uses `history-undo` / `history-redo` inside
the existing v1 envelope. Each action targets the original recorded command ID
at the authenticated author's current head and exact room revision. New
reversals require Edit phase. Design, revision, history transition and receipt
are written atomically before publication. Replayed receipts precede new-action
phase/revision checks. Capability loss retains the exact locally saved command
without raw legacy fallback; rejected history requires explicit review and a
fresh user choice rather than automatic rebasing.

The separately versioned `room-edit-history-v1` journal retains at most
**32 steps per author**, **128 per room** and **512 KiB serialized**. Oldest
entries are compacted first. Personalized snapshots contain only the recipient's
heads, labels, counts and availability. Unrelated peer edits survive reversal;
overlapping foreign or legacy edits permanently block affected entries, including
move-away-and-back changes and changed-link endpoints. Restored parts and links
retain identity, settings, ports, rest lengths and ordering, subject to current
inventory and connection rules. Reset retains history; mission/design replacement
clears it. Missing, stale or invalid history starts empty without changing the
saved design.

The browser suite observed one envelope and revision per reversal, exact
blueprint/peer agreement and all-old/all-new snapshots. Placement/settings,
connected-part restoration, separate authors, permanent ABA conflicts, reload,
Run/Pause/Reset/mission boundaries, native keyboard/text/touch controls, six
standard viewports and 390×360 focused short-sheet acceptance all passed.
Lost Undo acknowledgement plus reload recovered the exact original command
without a second mutation; capability loss held it pending. A stale-revision
rejection retained the action for review and required an explicitly chosen
fresh Undo. Existing viewer and axe assertions remain intact.

Worker tests separately cover reconstruction, failed atomic storage, retained-ID
reuse after receipt eviction, restoration limits and connection roles/cycles,
journal corruption/ordering and byte bounds, and broken-peer snapshot isolation.
Browser reload is not presented as a Worker restart test. Maximum 240-part
checks do not establish the wider 100-part project workflow.

Initial head `caf4d149590cb9c14c6bc181a9e727530c0f3ee8` passed CI/browser
checks and screenshot review. Concurrent W03 source
`1a5dcc85d7fa24a1184083e9df8c4947559d63da` was then integrated, preserving
both browser suites and architecture registrations. Three added regressions
verify friction torque settings through Undo/Redo and Worker reconstruction,
plus torque-only peer ABA conflicts. The final combined head passed all gates.
The subsequent pre-merge main change `a72c8189242862e616a0e12d103688c2dfec6eac`
only updated release notes.

The final PR artifact [15839842602](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47330554840/artifacts/15839842602) and production artifact
[15839019192](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47331655966/artifacts/15839019192) were downloaded and SHA-256 verified. Ten final PR
history views and twelve production history views were inspected, covering
desktop, portrait, landscape, tablet, short height, linked restoration,
separate authors, peer conflicts and lost-ACK recovery. Native tap highlighting
fades before screenshots while keyboard focus is retained. The production
archive contains **46 PNGs / 12,193,335 bytes**, SHA-256
`198c164643b44bafb416bc51a9024a81793fd12931ec569d185463dcaec99f05`, retained for 14 days until
`2026-12-18T12:11:52Z`.
Machine-readable details: [release evidence](evidence/w07-history-ec55c314.json).

Validation passed **314 files / 2,027 tests**, including **63 new tests across
17 files**, client/Worker TypeScript, strict lint, repository formatting, both
architecture checks and the production build. All source/test/registered
browser modules remain within 100 lines. No dependency or room, blueprint,
IndexedDB or edit-protocol version migration is introduced; the journal has its
own new key/version and validation. Existing operation fingerprints and the
ordinary 4096-character message cap remain unchanged.

The initial baseline was main `791e0362bd02d8abd25c3f98384ab365413e132b`
(runtime `cf597e9745469c776cfe02fba45dd293e7b053e9`). Against the integrated
W03 main above, the entry grows 455,584 → 460,960 bytes (+5,376, 1.18%);
gzip 118,334 → 120,180 (+1,846, 1.56%). The final PR mixed 240-part/96-link
Node benchmark measured **5.575 ms p95**; its 100-cycle heap check retained
**88,448 bytes** within the 16 MiB budget. The separate 240-part friction
heap check reported zero positive retained growth after 100 cycles.

A warm Node v24.22.3 history profile measured 200 alternating reversals after
40 priming edits and 40 warm-ups:

| Fixture               | Retained entries / journal bytes | Median / p95 / max (ms) |
| --------------------- | -------------------------------- | ----------------------- |
| 100 parts / 50 links  | 25 / 520,601                     | 2.90 / 6.06 / 11.02     |
| 240 parts / 120 links | 10 / 499,516                     | 3.85 / 5.56 / 7.89      |

This includes inverse application, bounded journal preparation/hash, one
personalized summary and room/history JSON serialization. It excludes storage
I/O, network, rendering and envelope fingerprinting. Neither Node measurement
establishes physical-device input/GPU latency.

Details: [history contract and controls](../../apps/games/docs/kinetic-editor-history.md).
W07 remains PARTIAL for group duplicate/delete, clipboard, alignment/distribution,
rotation/endpoint and library tools, simulation step/speed/trace/replay, complete
project workflows and the 30-part keyboard/touch and 100-part project scenarios.
Physical devices, real virtual keyboards, manual assistive technology/high
contrast, actual 200% zoom/400% reflow and real GPU/input latency remain open.
Wider N02 activity history, named snapshots and project recovery retain W09/W10
ownership. PR #550's independent local workshop remains separate.

### W07 / U03 — multi-selection and atomic translation (VERIFIED slice, 2026-12-04 AEDT)

[PR #793](https://github.com/workbench-soft/workbench-soft.github.io/pull/793)
merged after all required checks passed at final head
`dd201a26d3ce6a416702c00c4a55cbfdd6e23eb9`. The merged and deployed source is
`cf597e9745469c776cfe02fba45dd293e7b053e9`; Cloudflare Worker version
`6b652aab-b079-473a-8b80-168162074d81`. The Games deploy job and its
**Deploy the games** step both succeeded. Final-source production checks and
screenshot review passed. This verifies the selection/translation slice;
[W07 / #385](https://github.com/workbench-soft/workbench-soft.github.io/issues/385)
remains **PARTIAL**.

| Gate                                                      | Successful evidence                                                                                                                                                                                                                                                   |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Final PR Games types, tests, lint, architecture and build | [47313872169 / games 144975805381](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47313872169/job/144975805381)                                                                                                                              |
| Final PR Edge and repository formatting                   | [edge 144975805480](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47313872169/job/144975805480), [site-lint 144975804928](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47313872169/job/144975804928)             |
| Final PR Pages checks/build                               | [47313872406 / checks 144975805027](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47313872406/job/144975805027), [build 144975805431](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47313872406/job/144975805431) |
| Full desktop/mobile browser suite                         | [47313872299 / browser 144975805058](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47313872299/job/144975805058)                                                                                                                            |
| Actual Games deployment                                   | [47314750699 / deploy 144979689875](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47314750699/job/144979689875)                                                                                                                             |
| Main Pages workflow — publication jobs skipped            | [47314750661](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47314750661)                                                                                                                                                                    |
| Live W07 editor acceptance                                | [47315105490 / production-w07 144980071399](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47315105490/job/144980071399)                                                                                                                     |
| Live V2 regression                                        | [47315105537 / production-v2 144980054309](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47315105537/job/144980054309)                                                                                                                      |
| Live campaign regression                                  | [47315105614 / campaign 144980008148](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47315105614/job/144980008148)                                                                                                                           |
| Live W04 regression                                       | [47315105711 / production 144980008558](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47315105711/job/144980008558)                                                                                                                         |
| 1,000-seed V2 corpus                                      | [47315105428 / corpus 144980007567](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47315105428/job/144980007567)                                                                                                                             |

W07 deployment-validation job `144980007469` selected the successful Games
deployment above; the production job checked out that exact source and verified
the uncached live release marker before and after all editor flows. V2 validation
job `144980007573` selected the same deployment; V2 and campaign also passed
before/after identity checks. W04 ran from the same source without independent
marker probes. The Node corpus verified **1,000/1,000 seeds and 14,229 cases**
with no failures; it is not a live-browser probe.

Scope: Shift add/remove, replacing/additive projected box selection, select-all
editable, native Inspector checkboxes, whole-selection Fit and atomic drag/nudge.
Locked fixtures remain inspectable alone. One common snap/bounds displacement
preserves angles, settings, relative positions, links and unselected parts.
Single-part mutations are disabled and handler-guarded for groups. Peer changes
cancel the whole affected preview; late release or additive boxes cannot restore
deleted members. Pan and right-drag preserve the separate 3D orbit gesture.

The additive `translate-parts` command validates 1–240 full original bases inside
the existing authenticated v1 envelope, then commits one design, revision and
participant receipt before publication. New group commits require Edit phase;
earlier receipts remain recoverable in later phases. Optional capabilities gate
submission and replay; capability loss holds the pending original envelope.
Ordinary 4096-character limits and old fingerprints remain intact. Only valid
group envelopes receive the 131072-character ceiling, charged to the existing
quota before parsing. No dependency or room, blueprint, IndexedDB or protocol-
version migration is introduced. Shared pure rules preserve the local adapter
boundary of the independently open PR #550.

The browser suite observed every authoritative snapshot as all-old or all-new,
one envelope/revision per move and exact peer agreement. Native keyboard/touch,
cancellation, paused guards, six target viewport sizes and 390×360 focused-input
acceptance passed. Deliberately losing a group ACK then reloading replayed the
exact original command without a second move or revision; the outbox settled
only after its receipt and covering state. These receipts provide recovery,
not author-safe undo history. The browser fixture has three parts and two main
peers plus a routed recovery guest; maximum-size validation is covered by unit
and Worker tests.

Acceptance exposed a scrollable mobile notice without keyboard focus. The
native output now has a keyboard stop, accessible name and visible inset focus;
Tab reaches it and End scrolls its content without changing selection or the
shared design. Notice, Inspector and Run remain separate. Earlier harness
corrections established empty selection before Select all and waited for the
rendered compact layout before opening its sheet. Behavioral and axe assertions
were preserved; the final full browser suite and live W07 suite passed.

The [final PR artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47313872299/artifacts/15831040596)
and [production artifact 15830242328](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47315105490/artifacts/15830242328)
were inspected. Eight live group views were reviewed: Fit selection, projected
selection, atomic translation, lost-ACK reload, ordinary portrait (390×844),
landscape (844×390), short portrait (390×360), and the keyboard-scrolled notice.
The production archive contains **30 PNGs / 6,904,171 bytes**, SHA-256
`278a9855c97013657016301665753a149da7d59aa3c635d081a0b5bd4f01754b`, retained
for 14 days until `2026-12-18T10:22:54Z`.
Machine-readable details: [release evidence](evidence/w07-groups-cf597e97.json).

Baseline main is `0b48a64b4da342b5b444d6eb57a8d7a318ae3382`, whose Kinetic
runtime matched published source `1d28507c94eb0a3d6bde42a518d0d5b0e9d27c24`.
Validation passed **287 files / 1,909 tests**, including **68 new tests across
25 files**, client/Worker types, strict lint, formatting, both architecture
checks and production build. Entry size grows 443,015 → 451,711 bytes
(+8,696, 1.96%); gzip 114,800 → 117,513 (+2,713, 2.36%). The final PR Node
mixed 240-part/96-link benchmark measured **4.97 ms p95**; the 100-cycle heap
check retained **104,304 bytes** within its 16 MiB cap. These measurements do
not establish real-device input/GPU latency.

Details: [group release notes](../../apps/games/docs/kinetic-editor-groups.md).
W07 remains PARTIAL for group duplicate/delete, clipboard, alignment/distribution,
author/revision-safe history, rotation/placement preview and full endpoint tools;
U02 synonym/material discovery, unavailable-mission-part reveal and 200+ item
cost acceptance; server-defined step/speed, full trace/debugging and bounded
replay. The 30-part keyboard/touch construction and 100-part save/export/restore/
group-copy/history scenarios remain open, alongside physical devices, real
virtual keyboards, manual assistive technology/high contrast, actual 200% zoom/
400% reflow and real GPU/input latency. W02/W09/PRG-S02 and W10/PRG-S08 retain
their wider scope.

### W07 / U01 — responsive editor panels (VERIFIED slice, 2026-12-04 AEDT)

[PR #790](https://github.com/workbench-soft/workbench-soft.github.io/pull/790)
introduced the panel slice; [PR #791](https://github.com/workbench-soft/workbench-soft.github.io/pull/791)
made the V2 browser fixture reproduce a fresh mobile layout. Their final PR heads
were `7ec25a7518bc060fe6eb8caa2905442e53a0db8e` and
`f0d45e4f459f02fd666680fffedbe2c68f38d05a`, with all required checks green.
The final deployed source is `1d28507c94eb0a3d6bde42a518d0d5b0e9d27c24`;
Cloudflare Worker version `fedf2e3a-818a-4d10-b744-323c6634ef58`.
The Games deployment job and its **Deploy the games** step both succeeded.
The independent private-catalog merge (#789) triggered this latest deployment;
Kinetic application files match the panel/follow-up source `d075843916e11d7a6d057d3b1f2846e8e585cafd`.
All production gates below were repeated successfully against the published source.
All listed release gates passed. This verifies the responsive-panel slice;
[W07 / #385](https://github.com/workbench-soft/workbench-soft.github.io/issues/385) remains PARTIAL.

| Gate                                                            | Evidence                                                                                                                                          |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Feature PR Games checks, types, lint, architecture and build    | [47304261664 / check 144943154223](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47304261664/job/144943154223)          |
| Feature PR Pages checks/build and repository formatting         | [47304261687](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47304261687)                                                |
| Feature PR full desktop/mobile browser suite                    | [47304261775 / browser 144943153635](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47304261775/job/144943153635)        |
| Inspected feature PR screenshots                                | [Artifact 15826680185](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47304261775/artifacts/15826680185)                 |
| Follow-up Games checks/build                                    | [47305584418 / check 144947622457](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47305584418/job/144947622457)          |
| Follow-up full browser suite, including closed-panel V2 startup | [47305584541 / browser 144947621436](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47305584541/job/144947621436)        |
| Actual final-source Games deployment                            | [47306932107 / deploy 144952995749](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47306932107/job/144952995749)         |
| Live W07 panels, camera and precision — passed                  | [47307262168 / production-w07 144953386723](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47307262168/job/144953386723) |
| Live V2 production regression — passed                          | [47307262129 / production-v2 144953391309](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47307262129/job/144953391309)  |
| Live campaign production regression — passed                    | [47307262117 / campaign 144953325715](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47307262117/job/144953325715)       |
| Existing W04 production regression — passed                     | [47307261993 / production 144953325006](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47307261993/job/144953325006)     |
| 1,000-seed V2 corpus regression — passed                        | [47307262361 / corpus 144953326674](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47307262361/job/144953326674)         |

The earlier V2 run at the initial feature source stopped in `v2Saved`, waiting
for a visible save indicator inside the closed mobile Inspector. PR #791 opens
Inspector through its public toggle before the unchanged visible saved-state
gate, and starts the full browser fixture with compact panels closed. The fresh
production V2 rerun above passed on the final deployed source. No assertion was
removed or weakened, and no runtime change was needed for this harness correction.

The W07 production job validated the actual successful Games deployment,
checked out its exact source, and required the uncached live release marker to
match before and after camera, mechanical and panel acceptance. V2 and campaign
also verified that same marker before and after their flows. The final-source
[production screenshots](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47307262168/artifacts/15826659843)
were inspected: focused fields, notices, Close and Run remain clear in short
portrait, ordinary portrait and landscape. The artifact has 14-day retention.
Machine-readable details: [release evidence](evidence/w07-panels-1d28507c.json).

Scope: independently collapsible and resizable desktop Parts/Inspector panels,
locally saved widths/collapse preferences, and one-at-a-time transient compact
sheets with Close, Escape and grip swipe dismissal. Separators support 10 px
arrow steps, Shift 40 px steps, Home/End and Enter to collapse. Escape, pointer
cancellation, lost capture, blur and viewport changes restore a cancelled drag
without saving its intermediate widths. Short landscape uses a side drawer;
short portrait keeps the focused field, Close and Run reachable. Denied or
malformed preference storage leaves the current-session controls usable.

The final PR browser suite observed no shared edit messages from panel
interactions and preserved the peer part pose. It checked local preference
reload/isolation, native pointer/touch input, stable canvas/island/form nodes,
selection, search, details, scroll and unapplied precise drafts. Focus survives
visible layout transitions, returns to a toggle when its panel or separator is
hidden, and moves into revealed saved-blueprint/private-invitation content.
Tile selection arms placement, closes the compact library and focuses the canvas;
native library dragstart keeps its source mounted and the panel open.

The six viewport sizes were 360×640, 390×844, 844×390, 768×1024, 1280×800
and 1920×1080, plus 320×640 reflow-equivalent and 390×360 short-view checks.
The suite checked reachable controls, unique mounted IDs, no horizontal page
overflow, axe and page/console errors. A notice/sheet overlap found during
screenshot review was fixed; a rectangle-based regression checks that notices
remain clear of each open compact panel, including the short-height layouts.
Final PR screenshots were inspected in the artifact above (14-day retention).

Baseline: published source `d8b3ee2263f3da23e262ecc6d09611f9d78eb0e0`.
Local Games validation passed **262 test files / 1,841 tests**, client/Worker
types, lint, formatting, both architecture checks and the production build.
The local entry script grows 430,685 → 443,015 bytes (+12,330); gzip grows
110,650 → 114,800 bytes (+4,150, 3.75%). The feature PR Node mixed 240-part
benchmark reported 4.273 ms p95; the 100-cycle heap check retained 100,824 bytes
within its 16 MiB cap. These are Node measurements, not real-device latency.
No dependency, blueprint, room protocol or save migration is introduced.

Details and compatibility: [panel release notes](../../apps/games/docs/kinetic-editor-panels.md).
Visual viewport height/offset accommodation and short-view emulation do not
establish physical-device on-screen keyboard behavior. Actual 200% browser zoom,
400% browser reflow, physical touch devices, manual assistive-technology checks
and real-GPU/input latency remain open for W13/W15 acceptance.
W07 remains PARTIAL: atomic multi-selection/group/history, copy/paste and
alignment, remaining endpoint/rotation tools, step/speed/trace/replay, and the
30-part keyboard/touch and 100-part save/export/restore/group/undo scenarios.
W02/W09/PRG-S02 and W10/PRG-S08 retain their shared contract/project scope.

### W07 / U02–U03 — camera and precision editing (VERIFIED slice, 2026-12-04 AEDT)

[PR #787](https://github.com/workbench-soft/workbench-soft.github.io/pull/787)
merged after all required checks passed at final head
`bbbb4f42bce2f069d1a4c9a86ad0de774c67372b`. The deployed merge/source is
`2c936f004dc3986c20dbf05d742c9f2efb30de83`; Cloudflare Worker version
`d4678335-5e3a-44ea-99ba-c8be2bfe239e`. The deployment job and its
**Deploy the games** step both succeeded. This verifies the camera/precision
slice; [W07 / #385](https://github.com/workbench-soft/workbench-soft.github.io/issues/385)
remains PARTIAL.

| Gate                                                      | Successful evidence                                                                                                                               |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Final PR Games, Edge, types, lint, architecture and build | [47296827144](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47296827144)                                                |
| Final PR Pages checks/build and repository formatting     | [47296827299](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47296827299)                                                |
| Full desktop/mobile browser suite                         | [47296827161 / browser 144918320598](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47296827161/job/144918320598)        |
| Production Games deployment                               | [47297316646 / deploy 144920595621](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47297316646/job/144920595621)         |
| Live W07 camera and precision acceptance                  | [47297604644 / production-w07 144920949211](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47297604644/job/144920949211) |
| Live V2 production regression                             | [47297604722 / production-v2 144920949145](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47297604722/job/144920949145)  |
| Live campaign production regression                       | [47297604763 / campaign 144920906743](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47297604763/job/144920906743)       |
| Existing W04 production regression                        | [47297604800 / production 144920906917](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47297604800/job/144920906917)     |
| 1,000-seed V2 corpus regression                           | [47297604637 / corpus 144920906070](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47297604637/job/144920906070)         |

Scope: scene/selection fit and reset, two-finger pan/zoom, bounded planar
inertia, reduced motion, drag cancellation and refused-send restoration;
opt-in gear/rack spacing with shared placement/drag/ghost calculations.
The header minimum-size fix removes tablet page overflow. Link enqueue refusal
preserves the selected endpoint and its actual error. Snapping leaves link
creation explicit and preserves numeric/nudge precision.

The W07 production job selected the successful Games deployment above, checked
out that source and verified the uncached live release marker before and after
its flows. Fresh two-client rooms passed native browser touch, cancellation,
peer safety, keyboard Fit selection/Reset view, inertia/reduced motion and
idle settling. Placement, pointer drag, native library drop, disabled fallback,
local preference reload/isolation and exact peer agreement passed. The native
drop at (399.839, 220) satisfies the 80 px gear mesh radius; the inspector's
three-decimal rounding is accounted for without relaxing the spacing rule.

The six viewport sizes were 360×640, 390×844, 844×390, 768×1024, 1280×800
and 1920×1080. View controls remained reachable without horizontal page
overflow; axe and relevant asset/page/console checks passed. Desktop/mobile
camera views and the snap guide were retained and inspected in the
[PR artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47296827161/artifacts/15821434807)
and [production artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47297604644/artifacts/15822848136)
(14-day retention). V2 and campaign also verified the same live marker before
and after their scenarios. W04 executed its browser flow from the same source;
its runner does not independently check a release marker. The same-source V2
corpus verified 1,000/1,000 seeds and 14,229 physics cases with no failures
([audit artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47297604637/artifacts/15822998052)).

Baseline `59d5632697c4cb427a5e0554377c498547a6296f`: 250 files / 1,784 tests.
The final hosted Games suite passed **258 files / 1,821 tests**. Numeric 3D
fitting checks actual renderer geometry for all 123 catalogue kinds. The local
initial script grew from 422,174 to 430,685 bytes; gzip 107,746 → 110,650
(+2,904, 2.70%). Three.js remains lazy. At 240 anchors, the snap model measured
0.0323 ms median / 0.0598 ms p95 in Node 24.22.3; the final hosted 240-part,
100-cycle heap check retained 106,064 bytes within its 16 MiB cap.
No dependency, protocol or save migration is introduced.

Details: [editor release notes](../../apps/games/docs/kinetic-editor-camera.md).
Touch/mobile results are Chromium emulation; the new touch flow exercises 2D,
with 3D geometry and orbit checked separately. Physical devices, screen readers,
browser zoom/reflow and real-GPU/input-latency acceptance remain open. W07 still
needs responsive/resizable panels, multi-selection and atomic group/history,
remaining endpoint/rotation/alignment tools, step/speed/debug/replay and the
complete 30-part keyboard/touch and 100-part project/history scenarios.
W02/W09/PRG-S02 and W10/PRG-S08 retain their shared contract/project scope.

### W01 / E04 — фиксированный шаг и компенсация задержек

- #510 merged, PR Games 47111922683 and browser 47111922671 success;
  push Games 47112248039 and Pages 47112247892 success. Bounded catch-up
  (up to eight fixed steps per frame), warning once per run, clock tests.
  Production device smoke and measured CPU/capacity remain unverified.
  See [12-operations](12-operations.md) for the measured baselines,
  dated capacity model, incident and rollback runbook. W01 remains PARTIAL.

### W03 / M03–M04 — механический каталог и связи

Все шесть slices ниже merged; Games, Edge, Site Lint и browser прошли на
финальных PR heads. Номера runs — Games/Edge/Lint и browser соответственно.

| PR   | Проверенный slice                                       | CI runs                   |
| ---- | ------------------------------------------------------- | ------------------------- |
| #515 | Acyclic transmission forest, idler, replay/reset        | 47113519917 / 47113519923 |
| #528 | 4 gear/belt variants, ratio missions                    | 47114351713 / 47114351811 |
| #534 | 3 offset/limited hinges, gravity and angle limits       | 47116709472 / 47116709483 |
| #538 | RopeJoint, anchor, slack, persistence, swing mission    | 47117261909 / 47117261076 |
| #539 | Prismatic carriages, bounded force/travel, 2 missions   | 47125855407 / 47125855297 |
| #546 | Two-port 1:1 hoist, counterweight, W02 port integration | 47202891010 / 47202890991 |

Cumulative Games run 47203259833 deploy success at main SHA
d0458b2a1c118c4be0cf4294e90175909ee5da5f (descendant of #546);
Pages 47203259834 success. Twelve new part kinds and eight authored
missions across these slices; existing mission IDs preserved.
Further merged and verified slices (all four PR checks successful):

- #551: shared client/server mechanical pre-run guard; runs 47204254167 / 47204253900.
- #561: two force-limited winches, two missions; runs 47205410018 / 47205410146.
- #579: three suspension profiles, four bounded-torque motors, three missions; runs 47207632153 / 47207632126.
- #580: signal-controlled passive belt clutch, one mission; runs 47209119084 / 47209119128.

Games deployment success confirmed for #561 (47205788944), #579
(47207983406), and #580 (47209446641), including the earlier run guard.
Total across these merged slices: 22 new part kinds and 14 authored
missions. Published mission IDs preserved; replay v15 for #580.

Further confirmed W03 work (2026-12-04 AEDT):

- [#600](https://github.com/workbench-soft/workbench-soft.github.io/pull/600):
  native gear-rack conversion is already merged. `rackRail` couples its
  prismatic joint to the pinion through a Planck `GearJoint`; it is not an
  outstanding implementation item.
- W02 #602/#624/#629/#633 already supplied validated per-instance spring,
  drive speed/torque, slide and winch settings with compatible persistence;
  #654 verifies parameter contracts. These controls are editable in Free
  workshop; authored missions retain their specified settings.
- [#755](https://github.com/workbench-soft/workbench-soft.github.io/pull/755):
  merged native fixed joints, `rigidMount` and `rigidLift`, separate weld
  budgets and typed ports, saved-room/checkpoint identity, 2D/3D display,
  inspector controls and two appended authored lessons. Numeric tests cover
  relative pose, loaded motion, replay, invalid endpoints and mission bypasses.
  Browser CI covers two peers, keyboard/touch controls, invalid spacing,
  reconnect, reset and deleting one connection. Replay engine is v30-w03-weld.
  Merge: `693743b233ae615415396c42acfc6949e8b60412`.
  [Games/Edge/Lint/build run 47277016999](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47277016999)
  and [browser run 47277017013](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47277017013)
  passed. [Production deployment 47277254765 / job 144854361086](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47277254765/job/144854361086)
  succeeded for that merged source.
- [#774](https://github.com/workbench-soft/workbench-soft.github.io/pull/774)
  merged as `32a270691e13004755a03b6b8844fd9676c3addc`. It adds `reversibleWinch`:
  connected high reels in, connected low pays out, disconnected holds the
  spool target, with motor pulling force capped by `winchForce`. The native
  `RopeJoint` enforces the hard maximum independently; its reaction force is
  not capped by that motor setting. The slice includes a low-to-high teaching mission,
  parameter/backup/replay contracts, 2D/3D detail, inspector range and browser
  acceptance. Replay engine is v31-w03-reversible-winch.
  [Games run 47278154529](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47278154529),
  [browser run 47278154594 / job 144856863907](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47278154594/job/144856863907)
  and [Pages run 47278154483](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47278154483)
  passed. Main [Games run 47278454412 / deployment job 144858362887](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47278454412/job/144858362887)
  built and deployed that merged source successfully. Cloudflare published
  `workbench-games` version `a7f62559-facf-4e44-8c4c-c625410915f8` to
  `games.workbench-soft.com`. Main [Pages run 47278454361](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47278454361)
  completed affected detection successfully; its checks/build/deploy were skipped.

Live [production](https://games.workbench-soft.com/games/kinetic/) cloud-browser
smoke after #755 passed in a new isolated workshop: selected **Rigid cargo lift**,
connected the supplied bracket to its ball (1/1 weld), and ran to **VICTORY**
with 1/1 objective. Reset returned to EDIT with 0/1 objective and retained the
1/1 weld. The 3D toggle was acknowledged, and reload/reconnect retained the
joint. This is cloud-browser functional evidence; the graphics limits below
apply, and real-device acceptance and performance remain unverified.

Live winch smoke after #774 placed `reversibleWinch` at (480, 100), connected
the cable and two signal wires, and confirmed the inspector's 70–340 px range.
Run reached **VICTORY** with 2/2 objectives and **Winch: reeling in**. After a
tab recovery/reconnect, victory and all three links were retained. A subsequent
Reset returned to EDIT with 0/2 objectives, 2/2 wires and 1/1 rope.

Bounded live-browser limitation: WebGL was disabled in the cloud browser.
Activating 3D displayed **3D acceleration unavailable. Using compatible orbit
view.** The console contained expected THREE WebGL-context errors. During an
initial reset attempt the tab later crashed; it recovered automatically with
the saved room intact, and reset then succeeded. This was not an error-free
manual smoke or accelerated live-3D verification. Accelerated 3D passed remote
CI; real-device acceptance and performance remain unverified.

The [catalogue source audit](catalogue-audit.md) assigns the 112 kinds in its
PR #774 snapshot once across the normative M03 rows. Later W04 work added 11
kinds; the friction-clutch slice adds 2 more for 125 in the current source.
The raw gap is 75 to the 200-kind minimum and 87 to the 212-variant matrix.
There is no verified behavior-family registry/count yet. Neither the kind
total nor authored-example coverage proves the required 60 behavior families.

#### Friction clutches (2026-12-04 AEDT)

[#797](https://github.com/workbench-soft/workbench-soft.github.io/pull/797)
merged as `1a5dcc85d7fa24a1184083e9df8c4947559d63da` after all final-head
checks passed at `a8305410833ebb82337182d30cddcabe87567a78`.
The slice adds light/heavy friction clutches with 4/24 N m defaults and
validated 0.5–120 N m per-belt shaft controls. A torque-limited
constraint runs inside Planck's velocity solver; LOW/disconnected removes
the joint. It adds no auxiliary body. Existing binary-clutch behavior
and published mission IDs are retained. Teaching and combined missions
require actual power through the specified clutch, with a timed reversal
against an opposing motor in the combined lesson. Replay identity is v33.

[Games/Edge/lint/build run 47329099065](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47329099065),
[browser run 47329099062](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47329099062)
and [Pages checks/build 47329099058](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47329099058)
passed. Hosted Games ran 1,964 tests across 297 files. The 240-part friction
profile exercised 120 couplings over 100 measured resets after 20 warmups;
retained heap stayed within 16 MiB and all 120 discarded run arrays were
collected. Numerical coverage includes under-limit chains, torque caps,
pulley ratios, bounded passive-network energy and decay, actual power,
resource accounting, mission shortcuts and fresh Worker recovery.

The final PR browser job passed desktop and mobile-touch engagement,
overload slip, LOW coasting, renewed HIGH acceleration, peer settings,
pause/reload/reset, both lesson victories and persistent WebGL2 rendering.
Its `kinetic-w03-browser` screenshot artifact is retained for 14 days.

Main [Games deployment 47329574239 / job 145030215482](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47329574239/job/145030215482)
succeeded for the merged source. Cloudflare published `workbench-games`
version `233c4093-a2de-45ce-ac28-ece4db44d273` to
`games.workbench-soft.com`. Main [Pages run 47329574203](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47329574203)
completed affected detection successfully; checks/build/deploy were skipped.

[Production W03 run 47329877482 / job 145030553220](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47329877482/job/145030553220)
passed against `https://games.workbench-soft.com`, verifying the exact
merged release SHA before and after the browser checks. Fresh desktop and
mobile contexts verified torque controls and peer synchronization,
engagement/slip, release/coasting, renewed acceleration, paused reconnect,
Reset, 2D and persistent accelerated WebGL2, and both authored victories.
The `kinetic-w03-production` screenshot artifact (15839761074) is retained
until 2026-12-18. This is automated Chromium and mobile-touch emulation;
physical-device acceptance is separate.

The solver adapter is guarded and pinned to Planck 1.5.1. Its internal
velocity-buffer contract must be checked when that dependency is upgraded.
Finite solver iterations permit small local energy residuals; the tests
establish bounded passive-network energy and decay, not exact per-step
energy monotonicity for arbitrary networks.

W03 and #381 remain PARTIAL. Required work still includes the missing M03
families/variants, multi-sheave/slack pulley systems,
lever/counterweight assemblies, complete per-variant rendering, inspector,
learning/combined-mission evidence and final acceptance. The existing hoist
uses a taut 1:1 cable, rope sag is illustrative rather than collision-enabled,
and the legacy clutch remains a binary coupling. Physical Android/iOS device
acceptance and measured real-device performance remain unverified.

### W04 / M05–M06 — электричество и поля (2026-12-04 AEDT)

Ниже подтверждённые merged slices W04 (#382), с успешным PR CI:

| PR   | Реализованный slice                                                                           |
| ---- | --------------------------------------------------------------------------------------------- |
| #517 | Momentary contact sensor; legacy optical latch preserved                                      |
| #529 | Pressure/limit switches, XOR/NAND/NOR                                                         |
| #555 | Immediate relay, fixed timer presets and reset                                                |
| #559 | Clock, edge, pulse, toggle, counter, debounce                                                 |
| #565 | Material-selective magnets and directional air fields                                         |
| #573 | Triggered hamster and two authored challenges                                                 |
| #578 | Four field training and combined missions                                                     |
| #581 | Persisted adjustable delay and initial manual switch                                          |
| #583 | Authoritative live switch commands, tick journal, checkpoint replay                           |
| #604 | Explicit one-tick feedback register, combinational cycle rejection                            |
| #609 | Three electrical training missions                                                            |
| #613 | Named SET/RESET ports, persistence and reset-priority latch                                   |
| #618 | Fan-out bound, endpoint highlight, diagnostics, seeded DAG verification                       |
| #622 | Field inspector, causal acceptance regressions, desktop/mobile browser switch/reconnect/reset |

Все 14 PR подтверждены merged. Для #618: Games/Edge/Lint/build/browser
успешны; финальный PR head `e75440ba8c1603a531ef0078fcc080922592b9b1`.
Cumulative main SHA `6340b2a16dc3128259c0a601a8bdaa438fa9740c`:
[deploy run 47215619992](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47215619992/job/144645128679)
и [deploy run 47215620106](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47215620106/job/144644852624)
успешны. Девять новых authored missions (2 hamster, 4 fields, 3 electrical);
порядок опубликованных ID сохранён.

Ограничения: fan-out 16, live switch journal 256 событий на run;
pressure threshold 2 кг, fixed clock/pulse/counter/debounce presets,
reset priority SET/RESET, поля с фиксированными профилями материала и
силы. Это игровая модель, не CFD. #622 merged, final PR head `0fd5a4ca78779980b7ad6620fafcf77b49849081`;
[Browser](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs) job 144645411044,
Games 144645408862, Edge 144645407911, Site Lint 144645409205 — success.
Merge SHA `8775523669ee016f2c9095b45b70e7ad0bd310cc`.
[Deployment job 144647286452](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47216326491/job/144647286452) — success.
PR #628 merged (`c8d8e2e47530954b70015c5909d3f7e7a52f8650`):
[production smoke](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47216846078/job/144648495753)
успешно проверил реальный Games Worker после deployment #622: новая
изолированная комната, два браузерных клиента, питание двигателя,
live switch, reconnect и Reset. CI browser/build/Games/Edge/Lint green.
Физические мобильные устройства и независимая ручная приёмка остаются
непроверенными; эмуляция мобильного браузера их не заменяет.
Повторная сверка перед PR #773 выявила незавершённые pneumatic
source/valve/cylinder, магнитное отталкивание и воздушный шар из scope
W04/M03. Реализация и доказательства их выпуска приведены ниже.
Физические устройства и независимая ручная приёмка остаются отдельным
неподтверждённым gate; прежний production smoke их не заменяет.

### W04 continuation — pressure, repulsion, buoyancy and button

[PR #773](https://github.com/workbench-soft/workbench-soft.github.io/pull/773)
merged as `d9264afe154ac3ac30bfbb2c3c902b21105a8c7b`; final PR head `3430672dc4a763e685ab07589752879bcb1ff7c5`.
The release adds four material-selective repellers, regulated 120/240 kPa
compressors, a venting valve, two force-limited pneumatic pistons with
typed air hoses, a buoyant balloon and a six-tick pulse button. Ten
appended missions cover these additions. Integration preserves the
published W03/W04 mission IDs, including the earlier weld missions.
XOR/NAND/NOR/SET-RESET reference missions reject direct source-to-motor
bypasses. Explicit reference input recipes exercise the button without
scripting runtime play.

Integrated local validation at `2cdb224ebb2d637d24a4ca1c1ead6c13c46af3ca`:
**1,170 tests across 217 files passed**. Client/worker typechecks, lint,
format and architecture checks passed. Final-head hosted checks:
[Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47279896973), [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47279896822), and
[Browser](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47279896820) — success. Browser evidence covers
private owner/viewer permissions, pressure-driven extension and spring
return, switching, fresh reconnect poses, reset, 2D/3D and screenshots.
Pulse coverage includes keyboard and touch presses, automatic release,
paused recovery, authoritative receipts and fresh viewer enrollment.
The exact production release `d9264afe154ac3ac30bfbb2c3c902b21105a8c7b` was confirmed by
[Games deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47280166453) and
[production browser smoke](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47280388509) — success.
The production smoke ran from `d9264afe154ac3ac30bfbb2c3c902b21105a8c7b`;
record its deployed runtime SHA separately rather than assuming they
are the same commit.

A separate mixed W04 memory check used 240 parts and 132 links, with
264 native bodies and 48 constraints: compressor/valve/piston networks,
button/latch controls, balloon/cork suspensions, blowers and all four
repellers. At the same local integration SHA, after 20 warm-up resets,
100 resets of 30 ticks retained **86,632 bytes** against the **16 MiB**
limit. All **120/120** abandoned run arrays were collected. Each run
included 72 button presses to open, vent and reopen the networks.
Measured simulation time was 1,886 ms, or 1,956 ms including GC sampling,
in this hosted Node process. These are local runtime observations, not
physical-device frame-rate or latency evidence.

Replay engine is `kinetic-planck-1.5.1-replay-v32-w04-pneumatics-fields`;
old incompatible running checkpoints reset without discarding designs.
Pneumatics use ideal regulated pressure without stored gas volume,
pressure loss or hose collision. Force, travel, speed, return spring,
connection capacity and event history remain bounded.

User guides: [pneumatics](../../apps/games/docs/kinetic-pneumatics.md),
[repulsion](../../apps/games/docs/kinetic-repulsion.md),
[balloon](../../apps/games/docs/kinetic-balloon.md),
[pulse button](../../apps/games/docs/kinetic-pulse-button.md).
The [W04 troubleshooting guide](../../apps/games/docs/kinetic-w04-troubleshooting.md)
explains inspector states, shared live-input limits, pressure/load
diagnostics and required mission routes.
Software implementation, automated acceptance and production release
for this continuation are verified by the evidence above. The
[physical-device checklist](../../apps/games/docs/kinetic-w04-device-acceptance.md)
remains **unverified**. W04 and issue #382 stay PARTIAL/open until actual
manual/device results are recorded; no manual pass is inferred from CI.

### W04 browser and release-gate hardening (2026-12-07 AEDT)

[PR #1005](https://github.com/workbench-soft/workbench-soft.github.io/pull/1005)
merged as `da0cad946757d6878d1da8dcfaca27a8bcec5159`. The
[Firefox and WebKit CI matrix](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47741562828)
passed both engine lanes using a local HTTPS Worker, preserving the
production `Secure; HttpOnly; SameSite=Strict` membership cookie.
It covers live switching, pressure-driven extension/vent/spring return,
pulse timing, viewer restrictions, reconnect/reset, keyboard/touch and
automated accessibility. This is simulated browser coverage, **not**
physical iPhone, Android or assistive-technology acceptance. PR #1009
merged as `2f1c79c1fb1f2da2ec47c2e9cb105cbe19330ff5`; its
[Firefox/WebKit rerun](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47742010146)
passed after formatting the optional 3D fallback guard.

[PR #1006](https://github.com/workbench-soft/workbench-soft.github.io/pull/1006)
made production smoke verify the exact release marker.
[PR #1008](https://github.com/workbench-soft/workbench-soft.github.io/pull/1008)
gates W04 smoke on the actual successful Games deployment step, not
unrelated site-lint workflow status. After an unrelated Games completion
canceled a running acceptance run (#47742127425),
[PR #1010](https://github.com/workbench-soft/workbench-soft.github.io/pull/1010)
moved the concurrency key inside the gated production job. The
first post-fix uninterrupted live run remains to be recorded separately
when its production job actually passes; green or skipped gate-only runs
are not production acceptance evidence.

W04 remains PARTIAL and issue #382 open. Physical device, real screen
reader, FPS and 4G startup measurements are not verified by this work.

### W02 / M01–M02, C04 — domain contracts (2026-12-04 AEDT)

Confirmed merged slices of #380 (PR Games and browser checks passed):

- #516: versioned blueprint schema and legacy migration.
- #519/#531: stable-ID physics events and ordered goal evidence.
- #541/#569/#577: shared typed signal, axle, cable and spring ports.
- #557/#556/#558/#564: physical parameter validation, run lifecycle,
  mechanism preparation and fixed tick stages.
- #582/#584/#586: observed signal reads and native transmission load evidence.
- #592: timed sequences, duration and alternative evidence routes.
- #614/#617/#621: authored validation, mission/reference revision hashes and
  deterministic authoritative reference corpus.
- #602/#624/#629/#633: editable mechanical parameters, validated persistence,
  compatible signatures and multi-parameter inspector.
- #636: version-aware authored progress identity and compatibility contract.
- #638/#639: versioned episode diagnostics, failure reproduction recipes,
  bounded closed-event durations and explicit delivery tolerances.
- #641: numerical free fall, rebound, friction, density, CCD and 100 resets.

Recent exact evidence (Games / browser PR run IDs):

- #629: 47217115245 / 47217115200; merge
  `dd078b8674fdcca7c762f9503e49b08b7d731302`; push Games 47218144485
  and Pages 47218144547 success.
- #633: 47218401837 / 47218402183; merge
  `be40c699ecf02a75c1f6d2257e85fb43e59501ba`; push Games 47218716000
  and Pages 47218716264 success.
- #636: 47218804933 / 47218804709; PR Pages 47218804817 success;
  merge `63086b49560ef1a9e339f35d612eafe38f2845f9`; push Games
  47219121347 and Pages 47219121175 success.
- #638: 47218959055 / 47218958408; merge
  `c51a7d92b1a1417fea3f3c08e781d5f242a0b758`.
- #639: 47219865083 / 47219864280; merge
  `ef70f89f84b45f17bfcf4d447a2f5ec753ef9179`.
- #641: 47219900938 / 47219901042; merge
  `7d07477fcad50a6904e124caa3e605cfa6c49733`.

Further merged slices (Games / browser PR run IDs):

- #644: 12-axle chain, load and rope stability; 47220543438 / 47220543240;
  merge `de2fd68161507457ff47c4e9ecc06e143f91237b`.
- #646: actual native body/constraint counts; 47220890697 / 47220890624;
  merge `756fab2322e302b8cffacec93fb07083d2ef2d09`.
- #648: catalog geometry/material/port/parameter metadata and effective
  inspector settings; 47221682903 / 47221682929;
  merge `ebb576585cc51a2876c932cc7d49ff6604031c7d`.
- #649: conservative resource reservations and pre-run guard;
  47222030441 / 47222030430; merge `1206aef35564b6c2e233bcaf2ef7863dccae14b8`.
- #651: mechanism actions and orientation; 47222154280 / 47222154377;
  merge `b159672f5dbcb8fbb47e421b91396958ac35907b`.
- #652: authored example coverage index, including missing kinds;
  47222454814 / 47222454858; merge `7cf8188513ecfd24ba070046227869533833bc47`.
- #654: all instance parameter protocol/backup/receipt/hash acceptance;
  47222628478 / 47222628519; merge `0ee78ec13c08b698b973032db227a9978ddb6485`.
- #655: legacy Gravity/Remix/Power reference verification contract;
  47222995368 / 47222995251; merge `62911e42dc5bb1da99faa2c5fea75f80522b84f9`.

Additional confirmed W02 slices (Games / browser PR run IDs):

- #657: committed geometry overlap advisory; 47224745143 / 47224744794;
  merge `a6742f5ef41d903d7047bbeb25ae409170096522`.
- #661: exact powered interaction and locked route IDs;
  47225337232 / 47225337090; merge `18587fc4c17f031352dd9fdcfe30b2a16f3c4312`.
- #662: reference recipe bound to published rules;
  47225494840 / 47225494856; merge `c3085b1a5b8740e73c147fc748e4f9553b270b3c`.
- #663: caller snapshot across asynchronous hashes;
  47225868419 / 47225868773; merge `451160e693012514de94643e59e7028008ef2eee`.
- #664: atomic reference revision capture;
  47226097509 / 47226097541; merge `8b8050c32ab145b71ff90061c2c9577ee5ab59ac`.
- #666: named SET/RESET recipe ports;
  47226514294 / 47226514209; merge `d08a38e65b453507cfadb1963a4a63c2ba38dc1b`.
- #668: authoritative named-port acceptance fixture;
  47226801784 / 47226801722; merge `7cef5cada1e621281660010ab9f80f3a5e0fa986`.
- #669: reject reference-only evidence IDs;
  47227142030 / 47227142068; PR Pages 47227142018;
  merge `5d587d98d31fa4567772d4214d5c9111859ec919`.
- #670: opt-in single-instance logical evidence roles;
  47228136907 / 47228136921; PR Pages 47228137024;
  merge `479a7401769d359eaf00246411742532821801ee`.
- #672: contact and powered route role resolution;
  47228529996 / 47228530288; PR Pages 47228530161;
  merge `f110c27107ddf67dbc91dfdfc9cf5f6a2f690469`.

Confirmed cumulative post-merge workflows (Games / Pages):

- #641: 47220320450 / 47220320398 (includes #638 and #639).
- #646: 47221474697 / 47221475146.
- #648: 47221957954 / 47221957949.
- #651: 47222492594 / 47222492584 (includes #649).
- #654: 47223065870 / 47223065764.
- #655: 47223329983 / 47223329998.
- #657: 47225106680 / 47225106639.
- #662: 47225749758 / 47225749768 (includes #661).
- #663: 47226118375 / 47226118364.
- #664: 47226315583 / 47226315662.
- #666: 47226737564 / 47226737566.
- #668: 47227033808 / 47227033724.
- #669: 47227514326 / 47227514439.
- #670: Pages 47228652741 passed; Games 47228652668 cancelled.
  #672 Pages 47228843485 and cumulative Games 47228843600 passed.

Further verified W02 merges (Games / browser PR run IDs):

- #674: exact installed mechanical paths; 47228776444 / 47228776258
  (browser rerun passed); merge `b3ad342f834c3a15f6d2a90a495c1af10361daff`.
- #679: independent observed low-signal episodes and V3 diagnostics;
  47229669484 / 47229669643, Pages 47229669718; merge
  `b7cd60090d01853fcda4b6f28daf4eb270e511e0`.
- #682: authoritative low-state reference and replay acceptance;
  47229835141 / 47229834834, Pages 47229834948; merge
  `2fa7ad2e1705827e711e225e0343e7e1f5f906f1`.
- #684: 240-part signal benchmark; 47230101189 / 47230101197;
  merge `79037672f2d14f8a57031a2e59b9bab15c4d1cc2`.
  Runner p95 physics 0.137 ms, high query 0.010 ms, combined 0.028 ms.
- #687: five material examples; 47230469727 / 47230469854;
  merge `a3ee0e77eed67ab578695ad29ac2a964015a7da8`.
- #691/#693/#695/#698: logic, timing, support and transmission examples;
  cumulative 47231662399 / 47231662217 passed, merge
  `14bc1ccb76c5d6b2c90b2cb99b69e0c828539641`.
- #699: pressure/contact/limit sensor examples; 47232000089 / 47232000216;
  merge `58256bf74b328b143d87863589249afe92462955`.
- #702/#704: passive, field, payload and reverse belt examples;
  cumulative 47232461794 / 47232461730 passed, merge
  `e309fe37d6be4363b72d2f82ef390b558bcd45df`.
- #706: final motor/carriage examples and strict no-missing-kind CI gate;
  47232902483 / 47232902506 passed; merge
  `5c73c3f56806d0b47718b3d995522571435ddff0`.
  109/109 registered kinds, 928/928 tests in 183 files.

Confirmed cumulative main Games / Pages:

- #672: 47228843600 / 47228843485.
- #679: 47229945571 / 47229945450.
- #699: 47232206704 / 47232206701.
- #704: 47232756243 / 47232756201.
- #706: 47233135523 / 47233135506.

Stacked merges preserved append-only authored IDs. Earlier cancelled or
pending dependency checks are not reported as individually successful.

Further W02 verified merges (Games / browser PR runs):

- #707: undeclared evidence roles fail closed; 47233106811 / 47233106863;
  merge `733dea9c5a10b1965078d542208820078cd0e252`.
- #711: strict 300-seed generated reference regression;
  47234781012 / 47234780987; merge
  `43868fe60563c1fda9dcdc472674bc1d51610276`.
- #715: bounded generated admission for room level changes and private
  forks; 47235005023 / 47235005056; merge
  `8c1dcb9b0c1a80d6a9d7ac527ee5c09f21f5f21f`.
- #720: signed rotational power reader; 47235264311 / 47235264123;
  merge `50cbbcdc48c2b67b905fb87aca64cb8f888d34af`.
- #723: directed power goal events, separate capacity and V4 diagnostics;
  47235882563 / 47235882482; merge
  `91723fed7ef524c040538d8b2f44483b22dadb4d`.

Cumulative main Games / Pages runs passed:

- #707: 47233400634 / 47233400568.
- #711: 47235027360 / 47235027336.
- #720: 47235448735 / 47235448845 (includes #715; its own push cancelled).

Further confirmed main merges and deployments:

- #731: initial-placement role zones and two-role reference;
  merge `7d4bdfb5bd18cd5a395cd1ac507974bb67680437`.
  PR Games / browser: 47242651664 / 47242651528.
  Main Games / Pages: 47244056713 / 47244056611.
- #749: smoke architecture regression fixed; main Games / Pages
  47243148322 / 47243148375.
- #757: checkpoints bind gameplay rules and replay-engine identity;
  merge `4f380f160e934df6473c8ec02778f4972e94d57c`.
  Main Games / Pages: 47244435285 / 47244435057. Current engine:
  `kinetic-planck-1.5.1-replay-v37-distinct-route-contacts`.

Further W02 merges and cumulative main evidence (2026-12-14):

- #740: mission revision and solver identity across campaign namespaces;
  main Games 47246171814 and Pages 47246171874 passed.
- #760: exact-route revisions for historical challenges; main Games
  47245945189 and Pages 47245945161 passed.
- #761: exact-ID revisions for powered and circuit missions; main Games
  47246482614 and Pages 47246482615 passed.
- #762: exact routes for nine mechanical and logic missions; main Games
  47581319009 and Pages 47581319043 passed.
- #1569/#1585: durable `room-round-v1` record and W09 room-policy alignment.
  Main Games 48700664627, Pages 48700664795, W04 browser engines
  48700664622, private mission acceptance 48700664677 and deploy
  149701403142 passed on commit `d172190f`.
- #2213: append-only exact-route revisions for 56 uniquely resolvable
  legacy goals, merged at `c480822f`. The later Games release `744198fd`
  contains the changes and passed its main checks and deployment.

Acceptance and ownership boundaries:

- M01: versioned catalog metadata, native collision geometry, typed ports,
  validated parameters, editor actions and run lifecycle implemented.
  Resource reservation counts auxiliary bodies and potential joints;
  actual world counts are measured. The 720/720 caps preserve the
  existing 240-part/240-link envelope, not a measured device benchmark.
  All 109 registered kinds have authored examples; strict CI coverage
  gate #706 rejects missing kinds.
  Actual per-kind audio mapping and localized text need W08/W13 review.
- M02: fixed-step solver, numerical material tests, CCD, 12-axle chain,
  loaded rope and 100 reset acceptance passed. Pre-run overlap warning
  #657 passed CI and is advisory for committed geometry.
  Finite-state/force and collision-exemption regressions remain ongoing
  requirements as W03/W04 extend the catalogue.
- C04: the current authored corpus uses the authoritative solver; the first
  100 seeds in each legacy generated namespace have strict regression
  coverage. W06 separately verifies the V2 corpus. Stable seed ranges and
  authored IDs stay intact. Versioned failure recipes include bounded traces.
  Exact ID/port evidence supports ordered routes, duration and forbidden
  events. Named SET/RESET recipes and single-instance roles have authoritative
  acceptance tests with player UUIDs. Same-kind roles bind to distinct initial
  zones (#729/#731). Directed rotational power supports gear/belt axle evidence;
  linear power measurement is not implemented.
  Legacy kind-only goals remain on their historical IDs to preserve behavior
  and credit. #760–#762 append exact-route revisions. PR #2213 adds 56 more
  revisions where each route maps to one locked part or one inventory-limited
  editable role. Three pneumatic missions already use explicit event evidence
  and role bindings. The original missions `-5`, `-165`, `-314` and `-315`
  keep their historical kind-only semantics and completion credits. #2466
  pins the separate existing two-role trampoline reference. #2468/#2469
  append exact role-zoned revisions `-463` to `-465` for the downhill and
  chain missions; #2513 verifies those revisions against their references
  and #2514 localizes their text. The original solutions stay published
  under their existing IDs.
  Server-generated level selection and private forks require reference
  verification (#715). Offline/publication paths and V2 generator integration
  belong to W06/W12. Bounded alternative search and custom authoring validation
  remain with W06/W12.
- W09/W10: parameter signatures, edit envelopes, room/backup schemas and
  checkpoint compatibility share validation and tested roundtrips. #740
  persists mission revision and solver identity in room and personal credits
  across campaign namespaces. #1569/#1585 persist `room-round-v1` and align
  it with W09 room policy. #757 binds checkpoints to gameplay rules and the
  replay engine. Incompatible paused runs restart with the saved blueprint
  retained. Historical solver execution remains unimplemented; old credits
  stay preserved as historical rather than being reverified.
- Production: Games run 50035608740 (checks, build and deploy job
  154244451261) and Pages 50035608795 succeeded on `744198fd`, a descendant
  of #2213, #2466, #2468, #2469, #2513 and #2514. The 2026-12-20
  campaign smoke 50556652020 checked the live release marker `744198fd`,
  but failed on a heading assertion that included the `2D/3D` badge.
  Repair #2597 merged at `4cea49ff`; final-source smoke remains unverified.

- W02-C04-ZONES (2026-12-16): focused regression assertions for the
  already-published `Two independent bounce paths` exact-route mission.
  The tests pin historical mission -5, public/private role parity, distinct
  left/right initial bindings after movement, rejection of missing or
  duplicate-zone placements, and authoritative reference victory. This
  does not add another mission or change published IDs, rules or credits.
  Formatter/linter execution was unavailable in this session. Exact-source
  CI and release evidence must still be checked; the four historically
  ambiguous missions and historical solver support remain open.

- W02-C04-DOWNHILL (2026-12-16): append a separate exact-route
  revision of legacy `Continuous downhill handoff` (-165). Two distinct
  ramp roles bind to nonoverlapping initial placement zones and the ordered
  route; the published original mission, recipe, ID, campaign membership
  and historical credits remain intact. The public catalogue is append-only
  and the new test covers role ambiguity, invalid placements and an
  authoritative reference run. This is pending exact-source main CI,
  production release and live smoke. Three further historical ambiguous
  missions remain (-5, -314, -315); historical solver replay is still open.

- W02-C04-CHAIN (2026-12-16): append two exact-route revisions
  of the existing steel/iron chain bead workshops (-314/-315). Each revision
  binds four player chain beads to separate nonoverlapping initial zones
  and requires the terminal bead for the domino goal. The original missions,
  IDs, links, reference recipes and earned credits are unchanged. The
  append-only public manifest and authoritative positive/negative tests
  are included. Main CI, real-solver results, publication and live smoke
  require verification. Historical solver execution and final W02 acceptance
  remain open.

- W02/C04 regression coverage checks the separate authored revisions
  -463 through -465 against their source recipes and exact role contracts.
  The generic revision rule continues to reject ambiguous routes.

W02 exact-route reconciliation, 2026-12-20:

- #2466 merged regression coverage for the existing two-role trampoline
  example, including original `-5`, at `3d305519`.
- #2468 merged `Continuous downhill handoff — exact route` (`-463`),
  with two distinct ramp placement zones, at `2036e228`.
- #2469 merged exact four-role chain variants (`-464` and `-465`),
  with terminal-link contact, at `2f8d1251`.
- #2513 verified all three new revisions and their historical recipes
  in 11 focused tests, merged at `b8739743`; #2514 localized their
  titles, descriptions and hints, merged at `96e78ebc`.
- The public authored catalogue contains 464 entries. Previously published
  mission IDs and historical completion credit remain intact. Current
  solver identity guards preserve old completions as historical, without
  claiming that old physics can be executed by the new solver.
- The deployed descendant `744198fd` passed Games run 50035608740,
  including check (games), check (edge) and deploy job 154244451261.
  Its 2026-12-20 production campaign smoke failed in the title/badge
  assertion, now corrected by #2597. No exact-source rerun is verified.

- W02-SOLVER-3D (2026-12-20): the shared mission-progress and authored
  reference contracts now identify spatial missions with the pinned Rapier
  solver version instead of the unrelated planar Planck version. The decoder
  accepts both version families. A previously earned 3D completion with the
  old Planck identity remains credited as historical, without claiming a
  current solver replay. Planar mission identities and published mission
  rules are unchanged. Focused positive and version-mismatch tests are
  included; main CI, deployment and exact-source acceptance remain open.

- W02-SOLVER-3D / PRG-S08: the blueprint import and local project runner
  accept a spatial design with the former Planck label when the spatial
  mission ID and rules digest still match. The stored identity is retained.
  Checkpoint replay still checks the saved solver-bound hash, and old credit
  stays historical. A different rules digest or older Rapier version is
  rejected. The import regression failed on `3f211f8f` before the fix.
  Local blueprint, run, mission credit, checkpoint and replay checks pass
  (22 tests). See the [local projects guide](../../apps/games/docs/kinetic-local-projects.md).

### W02-SOLVER-3D / PRG-S08 — deployed blueprint recovery

- [#2599](https://github.com/workbench-soft/workbench-soft.github.io/pull/2599)
  passed [Games 50596323677](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50596323677)
  and deployed `3f211f8f`. [#2601](https://github.com/workbench-soft/workbench-soft.github.io/pull/2601)
  restored the blueprint version check and passed
  [Games 50697832594](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50697832594).
- [#2602](https://github.com/workbench-soft/workbench-soft.github.io/pull/2602)
  waits for the mission data during import. [#2603](https://github.com/workbench-soft/workbench-soft.github.io/pull/2603)
  fixes the test callback type reported by
  [Games 50698550634](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50698550634).
  Local app and Worker type checks passed. Production `57da426b` was
  confirmed before and after Chromium checks at 1280 × 800 and 390 × 844.
  Both held the deferred catalogue, imported a 3D blueprint for `-357`
  with its old Planck label, stepped once, and recovered the same record
  and tick after reload. Both used local projects with zero room sockets.
  [Games deploy](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50698861636/job/156442983715).
- The catalogue check in the live desktop workshop matched the titles and
  dimension badges for all 156 curated missions against 464 authored entries.
  The [shared-room campaign smoke](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50698046088)
  skipped the campaign job because the quota guard could not read the write count.
  The [LocalCI workflow policy](https://github.com/workbench-soft/local-ci/blob/main/dashboard/status/workflow-names.ts)
  excludes Games from AutoHeal Checks. The workspace register was updated in
  [workspace #992](https://github.com/workbench-soft/workspace/pull/992).

W02 remains PARTIAL. Do not close #380 until the open normative criteria
and relevant integration/production acceptance are verified.

### W06 / C03–C04 — Generator V2 VERIFIED (2026-12-04 AEDT)

[PR #778](https://github.com/workbench-soft/workbench-soft.github.io/pull/778)
merged after all required checks passed on final head
`31833297593be8e3e9da3ed5ccbe0c36b81596de`. The deployed merge commit is
`2f7fca3420d7eb1333e37e087b5df7125510e674`. W06-assigned C03–C04 criteria and
the applicable integration, compatibility, documentation and production gates are verified.
This completes [W06 / #384](https://github.com/workbench-soft/workbench-soft.github.io/issues/384).

| Gate                                     | Successful evidence                                                                                                                              |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Final PR Games, Edge and repository lint | [47281787440](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47281787440)                                               |
| Final PR Pages checks/build              | [47281787148](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47281787148)                                               |
| Combined desktop/mobile browser suite    | [47281787214](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47281787214)                                               |
| Production Games deployment              | [47282140868 / deploy 144870543910](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47282140868/job/144870543910)        |
| Hosted 1,000-seed V2 corpus              | [47282365864 / corpus 144870792705](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47282365864/job/144870792705)        |
| Live V2 browser acceptance               | [47282365854 / production-v2 144870841429](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47282365854/job/144870841429) |
| Existing W04 production regression       | [47282365899](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47282365899)                                               |

The hosted corpus report names the deployed commit above and solver
`kinetic-planck-1.5.1-replay-v32-w04-pneumatics-fields`. It verified
**1,000/1,000 seeds and 14,229 cases with no failures**: 34 causal fragments,
12 objective patterns, 36 mechanism-family combinations and 308 exact
semantic fingerprints. The longest winning reference took 181 ticks within
the 900-tick cap. There were 128 explicitly flagged deterministic fallback
selections. Hosted duration was 80.353 seconds; the equivalent local run
took 49.736 seconds. [Audit artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47282365864/artifacts/15814789885).

The separate `v2` namespace supports seeds 1–1,000,000,000 while preserving
Gravity/Remix/Power mappings, authored IDs and completion credit. The 100
pinned recommendations exclude timing/switch-only near duplicates. The
address space is not a claim of one billion distinct puzzle ideas.
Generation considers at most four structural candidates and a same-graph
fallback. Authoritative room changes and forks verify the exact reference;
simulation failure cannot silently substitute another mission for a seed.

The final local suite passed **227 test files / 1,203 tests**, app/Worker
types, lint, formatting and production build. The 100-seed PR corpus and
1,000-seed nightly/manual/post-Games runner share diversity gates. Cases
cover legal references, empty/incomplete constructions, legal shortcuts,
exact replay, arbitrary player UUIDs/creation order and bounded placement
alternatives. Golden mission/reference hashes protect the V2 mapping.

Live production checks used a fresh room with two browser clients and
normal placement/wiring controls. Shared victory, completion credit,
reload/reset, arbitrary seed entry and invalid bounds passed. Both page
loads returned HTTP 200; same-origin request/HTTP failures, page/console
errors, horizontal overflow and axe violations were absent. An uncached
live build marker matched the deployed commit both before and after the
flow. The [production screenshot](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47282365854/artifacts/15815124041)
was retained and inspected. Mobile evidence is browser emulation.

Compared with pre-V2 main `8b9132bb0254ac8d5046da3353085ee759f761f2`,
initial JavaScript adds 21,132 minified bytes / 6,972 gzip bytes; its total
is 236,048 / 76,955 bytes across five initial assets. In warm Node 24.22.3
measurements, generation p95 was 0.1252 ms and empty-cache admission p95
was 3.1547 ms. These measurements exclude network, Worker cold starts and
physical-device rendering. Recommendation sampling remains offline.

No W06-assigned C03–C04 requirement remains open. W05 playtesting, W13 manual/device
accessibility and W15 global release acceptance remain with their owning
workstreams. V2 difficulty is still labelled structural complexity; this
entry does not claim player calibration, general custom-puzzle solving or
historical solver execution.

User guide and reproduction commands:
[Generator V2](../../apps/games/docs/kinetic-generator-v2.md).

## W05 — Curated campaign shipped; C02 independent playtests pending

The initial W05 campaign runtime shipped in [PR #779](https://github.com/workbench-soft/workbench-soft.github.io/pull/779) and was production-verified on ca67b41327b5b9d72c35120c9dfac9ccc7efd5f4 (2026-12-04 AEDT). That release selected 115 missions in ten chapters, including 60 new authored challenges; its exact CI, deployment and live evidence remains recorded below as the historical W05 baseline.

The current curated campaign has expanded beyond that initial W05 baseline: the live main-branch guide lists **156 selected missions across 13 chapters**. Later W17/W18 and spatial-3D campaign additions contribute to that expanded catalogue; they must not be attributed to the original 115-mission W05 release. The current campaign chapter and mission membership is defined by apps/games/src/shared/machine-curated-campaign.ts and documented in [the player guide](../../apps/games/docs/kinetic-campaign.md). The first Gravity & Motion mission (-165) also received a focused correctness and feedback fix in [#2034](https://github.com/workbench-soft/workbench-soft.github.io/pull/2034) and [#2036](https://github.com/workbench-soft/workbench-soft.github.io/pull/2036): two distinct physical ramp contacts and receiver entry are required, and the UI reports the actual failed conditions. Those PR descriptions record that their own final-source production verification was still outstanding; do not infer deployment from merge alone.

The original W05 content remains versioned with concept fingerprints, staged hints, alternatives and forbidden shortcuts. Public level data excludes reference recipes, enforced by import-graph and emitted-asset build gates. The original 115-mission acceptance evidence remains valid for that release only; it does not prove acceptance of later chapter additions or later source changes.

### Historical W05 release evidence

The initial W05 combined application suite passed **249 test files / 1,779 tests**. Final PR checks, deployment and live acceptance succeeded:

| Gate                               | Successful evidence                                                                                                                         |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Final PR Games checks              | [47283391120](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47283391120)                                          |
| Final PR Pages checks/build        | [47283391249](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47283391249)                                          |
| Combined desktop/mobile browser CI | [47283391218](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47283391218)                                          |
| Production Games deployment        | [47283767215 / deploy 144875839382](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47283767215/job/144875839382)   |
| Live campaign acceptance           | [47283987125 / campaign 144876104046](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47283987125/job/144876104046) |

The successful Games deployment built the original merged commit and published Cloudflare workbench-games version de28c288-47bb-4259-b827-e1262c84302a. The [saved production report](evidence/w05-production-ca67b413.json) records the exact expected and checked-out SHA and verifies the uncached live build marker before and after the campaign flow. It confirms **193 authored missions and 115 curated missions** for that release. Exact final hints passed for **Remember a passing visitor** (-136), **Continuous downhill handoff** (-165) and **Two stage belt delivery** (-193).

Fresh desktop and emulated mobile clients passed chapter discovery and navigation, filtering, progressive hints and failed-request retry, authoritative victory, replay, recorded attempts, saved checkpoints, accessibility and layout checks for that initial release. The [production artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47283987125/artifacts/15817401280) retains the JSON report and desktop/mobile screenshots.

### Remaining C02 human acceptance

W05 / [#383](https://github.com/workbench-soft/workbench-soft.github.io/issues/383) remains **PARTIAL**. The current playtest protocol and reporter evaluate every mission in every current curated chapter: at least five implementation-unfamiliar participants per chapter, at least five independent observations per selected mission, completion/attempt/hint/dropout evidence, and at least **80% unaided completion of Foundation/tutorial missions**. With the current 156-mission / 13-chapter catalogue, the protocol must be run against one exact deployed SHA; mixed-release sessions, duplicate participant/chapter records and simulated participants do not count. The machine report intentionally remains non-ready until every coverage and tutorial threshold passes.

No real independent participant results are present in the repository evidence inspected for this continuation. Automated solver, browser and synthetic clients do not satisfy C02. Difficulty/time labels remain author estimates until the participant results are reviewed. The playtest protocol is [kinetic-campaign-playtest.md](../../apps/games/docs/kinetic-campaign-playtest.md); its report command is pnpm report:kinetic-playtest /absolute/path/to/anonymous-session-records.json from apps/games.

User guide: [kinetic-campaign.md](../../apps/games/docs/kinetic-campaign.md).
Playtest procedure and evidence format: [kinetic-campaign-playtest.md](../../apps/games/docs/kinetic-campaign-playtest.md).

## W10 — Local projects and portable progress

[PR #800](https://github.com/workbench-soft/workbench-soft.github.io/pull/800)
implements the local project, offline practice and portable personal-progress
slice of S01/P03/P05 and PRG01/03/04. Final reviewed head:
`121336fa7545310e89853cfbd971e93234534b92`. Merged source:
`3a8d5411033aba93b54709d9944c3a6a35e7297e`.

Named IndexedDB projects support create/reopen, rename, duplicate, validated
import preview, export, explicit deletion and publication as a separate private
workshop. Edits commit before the editor adopts their new revision. Compare-and-
swap protects concurrent tabs; conflicting edits become separate recovered
projects when storage permits, with an exportable in-tab fallback on quota or
capacity failure. Corrupt projects are isolated. The v1 upgrade preserves each
original record independently of the rolling history. Retention is 64 projects
and 10 prior revisions per project, with no silent project eviction.

Local simulation uses the shared engine and a replay checkpoint tied to the
saved project revision, run identity and solver version. Compatible interrupted
runs reopen paused. Recovery validates the actual winning tick and the mission's
fixed parts, inventory and connection rules before restoring a victory. Invalid
or incompatible designs remain available for editing/export. The shared fork
validator now preserves registered feedback and exact named latch ports. Saves
compare checkpoint stamps; project deletion removes its run in the same
transaction. Active runs request checkpoints every four seconds and on explicit
transitions. Four seconds is a scheduling target, not a guarantee against browser
termination or storage failure.

A versioned service worker prepares the static editor for cold offline reopening.
Readiness requires a complete cache matching the loaded page, with a 32 MB build
budget. Preparation omits credentials and does not cache room/API state. Local
projects run without opening a room socket. Camera/2D–3D view preferences stay
local. Offline reopening requires a previously prepared, retained cache and a
supported secure browser context.

Personal progress preserves the mission identities returned by authenticated room
credits. Guest exports offer validation, preview, confirmation, version-aware
idempotent merging and an interrupted-import journal. Import/clear uses a browser
Web Lock across the separate databases; destructive clearing is refused before
writing if that coordination is unavailable. Imported results remain personal and
unverified. Best practice results retain placed parts, elapsed time and inventory
as one result for one mission/solver version. Legacy data does not receive invented
revision metadata. Exports exclude room credentials, participant identities,
command receipts and verification claims. Deleting a project leaves personal
completion history intact.

### W10 release evidence — 2026-12-04 AEDT

| Gate                              | Evidence                                                                                                                                                                                                                                                                                                   |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Final PR Games checks             | [47333679628](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47333679628), successful; 2,142 tests across 345 files, app/worker types, lint, build and retained-heap gates                                                                                                        |
| Final PR browser regression       | [47333679599](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47333679599), successful; collaboration/history plus local projects, progress transfer and desktop/mobile offline recovery                                                                                           |
| Final PR Pages checks             | [47333679542](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47333679542), successful                                                                                                                                                                                             |
| Games production deployment       | [47334354258](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47334354258), successful [deploy job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47334354258/job/145046592854); Cloudflare version `c66a8c82-ea68-451f-b3b9-ba8e4aab1ce9`               |
| Exact-source W10 production smoke | [47334675928](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47334675928), successful [production-w10 job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47334675928/job/145046959302); live release marker checked before and after the recovery flows |
| Deployed source and live marker   | `3a8d5411033aba93b54709d9944c3a6a35e7297e`; independently read from the live `release.json` after deployment                                                                                                                                                                                               |

Recovery coverage includes 20 real circuit/physical fixtures, protected migration
copies, corrupt history fallback, aborted/quota writes, competing tabs,
interrupted imports, paused physics continuation and rejection of forged wins.
All 195 authored reference designs and the 20 legacy fixtures passed the shared
mission validator during the final review. Browser checks cover offline cold
reload, checkpoint continuity, resumed physics, earned mission victory and
restored-victory progress backfill at 1280×800 and 390×844, without room sockets
or page errors. These are desktop browser and mobile-emulation results.

**Status:** VERIFIED for the delivered local-project, offline-recovery and portable-progress slice. W10 remains PARTIAL as a parent workstream.
Account authentication, an authenticated cross-device profile service and profile
outage/delivery acceptance are not implemented here. Physical-device reboot,
real browser termination/eviction, native lifecycle/credential handling, manual
accessibility and independent acceptance remain open. Cross-mode room recovery,
roles/turns/timers/competition and 2/4/12-player fault/performance gates remain with
W09/W01/W14/W15. No whole W10 or PRG parent issue closes on this evidence.
[Local project documentation](../../apps/games/docs/kinetic-local-projects.md)
records retention, file limits and recovery paths. Earlier PR #550 is closed as
superseded by #800.

## W18 / #1637 — семейства жанра G01–G14 (2026-12-11)

- **G12** условия мира: [#1650](https://github.com/workbench-soft/workbench-soft.github.io/pull/1650), merge `fdc193a6`. Гравитация и плотность воздуха входят в версию миссии и повтор.
- **G01** огонь и взрывы: [#1666](https://github.com/workbench-soft/workbench-soft.github.io/pull/1666), merge `bdde50dd`. Свеча, спичка, фитиль, кремень, динамит с подрывной машинкой, бочка, нитро, ракета; стены из кирпича и досок ломаются. Состояния идут в контракт G14.
- **Проверка G01 и G12** на main `6d4a6d66`, который содержит оба merge: Games, Pages и Kinetic browser quality прошли 2026-12-11.
- **G02 и G03** метатели и удар: [#1684](https://github.com/workbench-soft/workbench-soft.github.io/pull/1684). Пушка, игрушечный пистолет, перчатка на пружине, молоток на защёлке, снаряды `<родитель>-shot` в повторе, угол и скорость в инспекторе, шесть миссий.
- **Проверка G02 и G03** merge `3879ad7a` на main: Games, Pages, Kinetic benchmark, W04 browser engines и private mission acceptance прошли 2026-12-11. Kinetic browser quality красный в задаче editor («settled paused replay schedules no idle animation frames»); он красный уже на `38f446d9`, до #1684.
- **G07** бегунки на лентах: [#1644](https://github.com/workbench-soft/workbench-soft.github.io/pull/1644), merge `d10c78cf`. Беличье колесо, мышиный мотор, беговой барабан, ветряк, ручка, ременный генератор и вентилятор на ремне; ремень показывает ход и проскальзывает.
- **G08** бытовая электрика: [#1679](https://github.com/workbench-soft/workbench-soft.github.io/pull/1679), merge `5109690a`; починки [#1680](https://github.com/workbench-soft/workbench-soft.github.io/pull/1680) (ID стенных миссий) и [#1683](https://github.com/workbench-soft/workbench-soft.github.io/pull/1683) (3D-рельеф лампы и пылесоса).
- **Проверка G07 и G08** на main `3879ad7a`, который содержит все эти merge: Games, включая выкладку, прошёл 2026-12-11. Kinetic browser quality там красный на проверке простоя повтора; его чинит отдельная сессия.
- **G10** свет, лазер и лупа: [#1688](https://github.com/workbench-soft/workbench-soft.github.io/pull/1688); восемь деталей, луч `traceLight` общий для физики и обоих видов, четыре миссии.
- **G09** воздух: [#1692](https://github.com/workbench-soft/workbench-soft.github.io/pull/1692), merge `2e257eaf`. Мехи, воздушный шар над пламенем, пар чайника G11; любой поток задувает свечу. Три миссии −373…−375. Проверка на main `62898e4f`, который его содержит: Games, включая выкладку, Pages, benchmark, W04 browser engines, private mission acceptance и Generator V2 прошли 2026-12-11. Kinetic browser quality там красный на глубинной проверке `kinetic-depth-smoke.ts` из #1690 и #1693; её ведёт сессия W16 editor.
- **G06** животные: [#1694](https://github.com/workbench-soft/workbench-soft.github.io/pull/1694), merge `fc003305`. Мышь, кошка, пешеход, банка корма и консервный нож; зрение по лучу, мышь проходит в щель, кошка ловит мышь мультяшно и пугается движения. Четыре миссии −376…−379. Проверка на main `cc0546ad`, который его содержит: Games, включая выкладку, Kinetic browser quality, Pages, W04 browser engines, private mission acceptance и Generator V2 прошли 2026-12-11.
- **G06, вторая часть** мартышка на велосипеде видит банан и крутит ремень, рывок верёвки открывает шторку, ящерица подбрасывает предметы. Три миссии −380…−382.
- **G08 лампа со шнурком** [#1698](https://github.com/workbench-soft/workbench-soft.github.io/pull/1698), merge `3402865e`. Рывок верёвки за шнурок переключает `deskLamp`, горящая лампа светит конусом G10 на датчик света и солнечную панель, лампу можно отразить. Миссия «Дёрни за шнурок» −383.
- **G07 предел ремня** [#1699](https://github.com/workbench-soft/workbench-soft.github.io/pull/1699), merge `25c9a629`. Связь `belt` уже не создавалась дальше 480 px между центрами шкивов; теперь это константа `MAX_BELT_LENGTH` для правила и подсказки порта, тест закрепляет её для бегунков G07.
- **G07 конвейер** [#1700](https://github.com/workbench-soft/workbench-soft.github.io/pull/1700), merge `c4cad45e`. Лента идёт по петле: сверху везёт вперёд, снизу возвращает назад, на торцах идёт вверх и вниз; в 2D и 3D видны обе ветви.
- **Проверка лампы, ремня и конвейера** на main `c4cad45e`, который содержит все три merge: Games, включая выкладку, Kinetic browser quality, Pages, benchmark, W04 docs quality, W04 browser engines, private mission acceptance и Generator V2 прошли 2026-12-11.
- **G10 луч в объёме** [#1703](https://github.com/workbench-soft/workbench-soft.github.io/pull/1703), merge `cbf10644`. Солнце, фонарь, зеркало, призма и лупа работают в объёмном мире: `traceSpatialLight` ведёт лучи по Rapier `castRayAndGetNormal`, лупа поджигает фитиль в фокусе, объёмный редактор рисует лучи; `SPATIAL_ENGINE` прежний. Проверка на main `cbf10644`: Games, включая выкладку, Pages, benchmark, spatial determinism, W04 docs quality, W04 browser engines, private mission acceptance и Generator V2 прошли 2026-12-11; Kinetic browser quality прошёл со второй попытки, первая упала по таймауту `kinetic-depth-smoke.ts`, как и первая попытка на `ca616c34` до этого merge.
- **G09 плотный воздух и струя мехов** [#1704](https://github.com/workbench-soft/workbench-soft.github.io/pull/1704), merge `d172190f`. Вентилятор дует сильнее в плотном воздухе и слабее в разреженном, магниты как были; кадр прогона несёт `air` с ID дующих мехов, и слой воздуха рисует их струю в 2D и 3D. Проверка на main `d172190f`: Games, включая выкладку, Pages, benchmark, W04 docs quality, W04 browser engines и private mission acceptance прошли 2026-12-11. Kinetic browser quality там красный дважды на ожидании победы в `kinetic-depth-smoke.ts` (миссия «Diagonal ramp»); тот же сбой воспроизводится локально на `c4cad45e` до G10 и G09 (1 из 6 прогонов), его ведёт отдельная сессия.
- **G04** трубы, ёмкости, особые мячи и хрупкие цели: [#1681](https://github.com/workbench-soft/workbench-soft.github.io/pull/1681), merge `9d24494d`. Проверка на main `3879ad7a`, который его содержит: Games, включая выкладку, прошёл 2026-12-11.
- **G05** гвоздь, доска, свободное колесо и верёвки на концах качелей: [#1686](https://github.com/workbench-soft/workbench-soft.github.io/pull/1686), merge `d08121cd`.
- **G11** ножницы, иголка, чёртик из коробки, ящик-задержка, заводная игрушка и чайник; шар лопается от иглы, пули, огня, ножниц и шестерни. Шесть миссий −367…−372.
- **Kinetic browser quality** снова зелёный на `0666a2f0` после [#1689](https://github.com/workbench-soft/workbench-soft.github.io/pull/1689).
- **G11, merge** [#1691](https://github.com/workbench-soft/workbench-soft.github.io/pull/1691), merge `e18aefab`. Проверка на main `c473a82a`, который его содержит: Games, включая выкладку, W04 browser engines, Kinetic browser quality, benchmark, private mission acceptance, Pages и Generator V2 прошли 2026-12-11.
- **Workshop Classics** глава 13 кураторской кампании, 15 миссий −384…−398, [#1702](https://github.com/workbench-soft/workbench-soft.github.io/pull/1702), merge `ca616c34`. Каждая цепь выигрывает с эталоном, проигрывает с пустой сценой и без любой связи и выигрывает при сдвиге каждой детали эталона на ±4 px и ±0,03 рад.
- **Workshop Classics, main** на `ca616c34` прошли Pages, W04 browser engines, W04 docs quality, benchmark, private mission acceptance и Kinetic browser quality (перезапуск). Games, включая выкладку, прошёл на `cbf10644`, который содержит главу. Kinetic browser quality на `cbf10644` один раз упал в объёмном смоуке главы 12 и прошёл при перезапуске.
- **Не проверено** ручная приёмка на устройствах и экранных читалках.

## Что остаётся

Срез 2026-12-25, рабочая версия `f8233cca` ([Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51740150858),
[браузерные проверки](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51740150910)). Независимая приёмка нашла пробелы в коде и тестах,
поэтому запись от 2026-12-24 «код написан во всех пакетах» была неверной.
Часть пробелов закрыта ([#2763](https://github.com/workbench-soft/workbench-soft.github.io/pull/2763)–[#2814](https://github.com/workbench-soft/workbench-soft.github.io/pull/2814)), остальные указаны в таблице.

**Решение владельца 2026-12-26:** проверки на iPhone и на слабом Android сняты.
Они не проводились и не считаются пройденными. Единственный телефон для
приёмки Pixel 11 Pro XL.

| Пакет | Статус   | Что осталось                                                                                                                                                              |
| ----- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| W01   | PARTIAL  | Откат и журналы в рабочей версии (нужен Cloudflare). Слабый Android и iPhone сняты                                                                                        |
| W02   | VERIFIED | Ничего, #380 закрыт 2026-12-25                                                                                                                                            |
| W03   | VERIFIED | Ничего: касания и TalkBack на Pixel 11 Pro XL, NVDA и VoiceOver на Mac пройдены; iPhone снят                                                                              |
| W04   | VERIFIED | Ничего: касания, 240 деталей, запуск и TalkBack на Pixel, NVDA и VoiceOver на Mac пройдены; iPhone снят                                                                   |
| W05   | VERIFIED | Ничего: миссии проверены тестами, плейтесты C02 сняты владельцем 2026-12-25                                                                                               |
| W06   | VERIFIED | Ничего                                                                                                                                                                    |
| W07   | VERIFIED | Ничего: касания и клавиатура в обоих положениях проверены на Pixel; iPhone снят                                                                                           |
| W08   | VERIFIED | Ничего: 59–60 FPS на Pixel 11 Pro XL, слабого телефона нет; сравнение графики и звук людьми сняты                                                                         |
| W09   | VERIFIED | Ничего: четыре режима пройдены в рабочей версии ([прогон](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51783095240)); матч с людьми снят       |
| W10   | PARTIAL  | Приложение Games на телефоне. В Chrome на Android уход и возврат проверены                                                                                                |
| W11   | PARTIAL  | Ссылка на комнату открывает браузер, а не приложение. Android в Chrome проверен                                                                                           |
| W12   | VERIFIED | Ничего: личная миссия создана и решена в рабочей версии ([прогон](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51783095240)); публикация снята |
| W13   | VERIFIED | Ничего: NVDA, VoiceOver на Mac и TalkBack пройдены; iPhone и вычитка носителями сняты                                                                                     |
| W14   | PARTIAL  | Нагрузка в рабочей версии                                                                                                                                                 |
| W15   | OPEN     | Независимая приёмка после пунктов выше                                                                                                                                    |
| W16   | PARTIAL  | S3D08: рисование жёлоба на телефоне и общая сверка. Два пальца, шаг физики, 60 FPS на Pixel, NVDA и VoiceOver на Mac пройдены                                             |
| W17   | PARTIAL  | CH07 отложен владельцем 2026-12-25; CH06 решено не делать                                                                                                                 |
| W18   | VERIFIED | Ничего, #1637 закрыт 2026-12-25                                                                                                                                           |

## Текущий стек и границы

Astro, TypeScript, Preact (интерактивные DOM-панели), Canvas2D,
lazy Three.js, Planck, Cloudflare Workers/Durable Objects/WebSockets.
Preact миграция не означает перенос physics, 3D renderer или server
в компоненты. Мигрированы library, selection/physical properties, precise pose, transport,
mission selector/jump/objectives/victory, view tools, grid snap, sound,
shortcuts, part actions, connection controls, signals, progress и feedback.
Room access/invite/new workshop также мигрированы (#477); финальная
приёмка архитектуры и устройств остаётся.
Сохранять IDs, UX, focus и browser tests.
EditorState — один источник истины клиента; local draft/presentation
state допускается, не дублировать серверный blueprint.

Текущая сеть: до 12 участников, один общий blueprint, общая
симуляция и победа, независимая камера, курсоры, link invite.
Серверная participant identity, owner/editor/viewer access и revocation
реализованы для браузерных комнат, включая private room UI;
специализации, ходы и соревнование тоже работают. Профили, восстановление
владельца и нативные credentials сняты
[решением владельца](../kinetic-device-only-progress.md).
Мультиплеерные режимы N05–N08 — обязательный новый scope, не готовые
функции. Ни один исходный критерий P/M/C/U/V/A/N/S/E/Q/R не снят.

Решение о реализации: сначала N01–N04 и safety contracts, затем
N05 full cooperative UX, N06 roles, N07 turns, N08 independent
competition; остальные workstreams идут параллельно при отсутствии
конфликтов файлов. Не закрывать W09 после одного режима.

## 2026-12-04 W08/V03: mixer and audio lifecycle implementation

[PR #805](https://github.com/workbench-soft/workbench-soft.github.io/pull/805)
claims the unoccupied W08 audio slice against main `098c0fd`. The issue, open
PRs, branches and local file claims were checked before the first spec commit.

- Local master/effects/music controls preserve existing preferences and remain
  silent until a gesture. Sound preferences stay on each device.
- Actual fresh contact impulses supply material timbres. Powered motion supplies
  bounded device loops. Original optional music uses no external recording.
- Pause/reset stop loops and music. Mute/disconnect/background suspend output;
  teardown closes the context. Checkpoint reconstruction clears historic impacts.
- At most 8 transient, 4 device and 2 music voices are active. The configured
  full-volume peak sum is bounded by 0.352. Optional frame observations fit the
  existing 60 KiB/s budget before sacrificing motion cadence.
- Local verification after W10 integration: 361 files / 2,198 Games tests pass;
  lint, both TypeScript projects and build pass. The original room-only
  native-Web-Audio browser acceptance passes
  at 1280×800 and 390×844, including separate peer settings, gestures, channel
  muting, pause/reset/background/disconnect and page teardown. Both screenshots
  were reviewed. The full Kinetic browser regression also passes, including
  2/4/12-client load, physics, campaign, editor/history, accessibility and resume.
  The visibility transition uses an explicit lifecycle fixture.
- Existing bandwidth gates remain unchanged: mixed 240-part scene yields
  60 frames / 4 s, 0 skips and 44,704 bytes/s; maximum-ID dynamic scene remains
  at 59,419 bytes/s. Against W10 main `6c7750c`, the initial script changes
  from 511,692 to 529,323 bytes (gzip 135,095 to 141,068) in local production
  builds. This includes the local/offline integration.
- W10 local projects now share the mixer, material/power observations and cleanup.
  Real local-run tests cover power, signals, collisions, pause/reset and recovered
  victories. Desktop/mobile offline-reload audio checks join the browser suite.

### W08 release evidence — 2026-12-04 AEDT

PR #805 merged as `025d8fadffd9c278db7c082235d3c6a129f22487` with the same
verified tree `272e0319139de48f7d86fedefb97959c9314d784` as its final head
`d645b02a955b9516cd73849b97469a0563bfbd82`.

| Gate                         | Successful evidence                                                                                                                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Final PR Games checks        | [47336706344](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47336706344): 361 test files / 2,198 tests, lint, app/worker types, build and retained-heap gates           |
| Final PR Pages checks        | [47336706332](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47336706332)                                                                                                |
| Full browser regression      | [47336705956](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47336705956): collaboration/history, W10 offline recovery and W08 room/local audio at desktop/mobile widths |
| Production deployment        | [47337447946 / deploy 145057370015](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47337447946/job/145057370015), including the actual **Deploy the games** step         |
| Exact-source live acceptance | [Recorded report](evidence/w08-audio-025d8fad.json): exit 0; source marker verified before and after both viewport flows                                                                          |
| Browser screenshots          | [W08 artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47336705956/artifacts/15842002933), retained through 2026-12-18                                            |

Cloudflare Worker version `0d7e2a0a-aa2f-434f-b497-bb0af7a5d6b7` serves the
merged source above. Independent live marker reads also matched before and
after production acceptance. The checked-in report records gate links,
source identity, bounds, bundle comparison, native Web Audio resource results
and the production log/screenshot hashes.

The production script exercised real shared rooms and copied local projects,
separate saved channels, gesture gating, pause/reset, mute, disconnect/reconnect,
visibility transitions, offline checkpoint reload/resume and final page teardown.
It observed one context per document, at most four active fixture voices and
zero active/connected oscillators after reset; navigation then closed the context.
All four production screenshots were reviewed. The temporary runner used the
workspace proxy and its known CA key; product code and assertions were unchanged.

**Status:** VERIFIED for the automated V03 mixer, simulation-audio and lifecycle
slice. Full W08 remains PARTIAL. V01/V02 art/models/LOD, physical speaker/headphone
listening, Safari/iOS and native interruption handling, and manual assistive-device
acceptance remain open. Chromium touch emulation and the explicit visibility
fixture do not satisfy those physical-device gates.
See the [audio guide](../../apps/games/docs/kinetic-audio.md).

## 2026-12-04 W08/V03: audio recovery, measured performance and acceptance

[PR #815](https://github.com/workbench-soft/workbench-soft.github.io/pull/815)
completes the software improvements to the V03 mixer and simulation audio.
[PR #825](https://github.com/workbench-soft/workbench-soft.github.io/pull/825)
strengthens the production acceptance runner after Chromium disproved its
original assumption that an injected meta policy always blocks analytics first.
The follow-up changes testing and documentation; the released application,
worker, assets and dependency objects are identical to the feature release.
[PR #827](https://github.com/workbench-soft/workbench-soft.github.io/pull/827)
corrects a separate W07 acceptance-fixture sequencing error: the peer waits
for completed durable-save status before sending its restoring keypress.
Application behavior and every existing assertion remain unchanged.

### Behavior and defaults

- Sound starts off; Master and Effects start at 100%, Music at 0%. Settings
  remain local to the device. Remembered preferences still require a gesture.
- Context creation/resume occurs inside that gesture, then synthesis loads
  lazily. Concurrent starts are deduplicated; stale starts are cancelled.
- Starting, ready, interrupted, unavailable and failed playback have explicit
  feedback. Retry recovers failed starts, and Preview sound works in an empty
  workshop while editing or paused. A stalled start times out after eight seconds.
- Failed preference writes retain working session values and show session-only
  status until that same setting is successfully saved.
- Pause, reset, disconnect, backgrounding, reconnect and offline checkpoint
  recovery dispose stale voices and wait for fresh scene observations. Local
  projects and shared rooms use the same bounded engine.
- Native labelled sliders expose percentages and muted values. Controls have
  visible focus, 44 px targets, polite status feedback and reduced-motion support.
  Adaptive panel scrolling keeps focused controls visible in short layouts.

### Verified source and release

The feature's final head `9eebd5d3c363e078b7c8fc73c818ae2878990f73`
passed its five required workflows on identical tree
`ebd8bec1be2bdf47d3ee7b4a0aa45473b94d11e0` and merged as
`f5c6784d656822d4a65fcb67da7c7df2ff97fcd2`.
Its actual Games deployment succeeded. The first production matrix passed
Firefox and WebKit; Chromium stopped at the safely intercepted analytics request
before its audio suites. That incomplete matrix is retained as historical evidence.

All three production audio engines subsequently passed on deployed source
`e7450ddb7670be6a35b2db1d82e5388ae82d9c67`, including the original privacy path.
The separate W07 fixture failure is retained in the evidence and corrected by
PR #827. The final release-verification source is `6584a28107a3b006b73559042f975a1819c74829`.
Its actual **Deploy the games** step passed, and Chromium, Firefox and WebKit
each verified that exact live source before and after their complete audio runs.
Source identities, workflow/jobs, reports, artifact links, bounds and measurement
limits are recorded in the [completion evidence](evidence/w08-audio-completion-6584a281.json).

| Gate                                             | Successful evidence                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Feature Games, Pages and full browser regression | [Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47354009034), [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47354009186), [browser](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47354008985)                                                                                                                               |
| Feature audio and native editor accessibility    | [Three audio engines](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47354009003), [eight native editor cases](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47354009069)                                                                                                                                                                                             |
| Follow-up final-head CI                          | [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47365316112), [Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47365316144), [Kinetic audio quality](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47365316086), [Kinetic browser quality](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47365316083) |
| Actual final Games deployment                    | [Games deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47366627891/job/145159544313)                                                                                                                                                                                                                                                                                                 |
| Exact-source three-browser production acceptance | [Three audio engines](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47367150359)                                                                                                                                                                                                                                                                                                               |
| Exact-source W07 group-restore acceptance        | [W07 production acceptance](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47367150475)                                                                                                                                                                                                                                                                                                         |

Feature Games checks passed 2,635 tests across 434 files; Pages passed 2,039
tests across 250 files with zero Astro diagnostics. The follow-up Games checks
passed 2,662 tests across 440 files, plus lint,
application/worker types, build and memory gates. All 97 feature code/workflow
files remain within 100 lines. PR #825 changes 19 code/workflow files, at most
96 lines each; PR #827 changes one 87-line test file. No application package
or recorded audio asset was added.

### Measured performance and sound

| Workload                                              |        Before | Completed implementation |
| ----------------------------------------------------- | ------------: | -----------------------: |
| Native parameter writes across 1,500 unchanged frames |        54,000 |                        0 |
| Extra suspension timers across 150 quiet frames       |           150 |                        0 |
| Initial entry, matched gzip builds                    | 153,293 bytes |            153,112 bytes |

The deferred synthesis module is 10,874 bytes raw / 3,374 bytes gzip.
The initial entry saves 181 gzip bytes; loading the complete feature adds
3,193 gzip bytes relative to the matched baseline. Document import waits for a
gesture; offline preparation intentionally caches the module. Scheduling p95
batch means stay below the 1 ms gate. These measurements describe synchronous
native-API scheduling, not speaker latency or physical-device rendering cost.

Native rendered samples cover five materials, five devices and four cues,
channel scaling/isolation, mute, voice limits and cleanup. Chromium and WebKit
also pass timed fades and the full 14-voice mix, with maximum observed peak
about 0.294515 below the configured 0.352 bound. Initial stop/mute renders are
silent. The Firefox version tested lacks offline suspend/resume; its timed
cases are explicitly unsupported, and its initial mix covers 13 voices.
The runtime keeps the 8 effects + 4 devices + 2 music voice cap and the existing
60 KiB/s sender budget, physics and save/protocol compatibility.

### Accessibility and acceptance boundaries

Automated browser checks cover keyboard operation and focus restoration,
supported WCAG 2.2 AA Axe rules, 320 px reflow, enlarged text, short panels,
forced colors and reduced motion. Native editor coverage is carried from
PR #815 because all nine checked product objects remain identical; PR #825 and
PR #827 do not claim a fresh native-editor run. That eight-case gate passes
100%, 200% and 400% browser zoom, light/dark forced colors, increased contrast,
reduced motion and native fullscreen exit. Native zoom is a completed automated
gate, not an outstanding manual task. Six final WebKit screenshots covering
desktop/mobile, startup/failure/storage feedback and forced colors were reviewed.

The strengthened runner installs known-endpoint interception before navigation,
keeps normal production TLS, verifies counted local parser/preload traffic and
preserves Firefox's actual worker/cache offline recovery. Reports state the
limits around redirected initial URLs and service-worker-controlled resources;
the built Kinetic worker scope is separately checked for telemetry additions.

**Status:** the software release and supported automated V03 acceptance are
verified. Physical speaker/headphone listening and output latency, actual
iOS/Android OS interruptions, and NVDA/VoiceOver/TalkBack sessions still require
device acceptance. No full WCAG conformance or physical pass is inferred from
automation. W08 remains PARTIAL for those checks and the separate V01/V02
art/models/LOD work. See the [audio guide](../../apps/games/docs/kinetic-audio.md).

## 2026-12-05 W11 / P01: guided-practice software release

**Status: VERIFIED for the guided-practice software slice and its supported automated acceptance.**
[W11 / #389](https://github.com/workbench-soft/workbench-soft.github.io/issues/389)
remains OPEN/PARTIAL for the other parent requirements.

[PR #831](https://github.com/workbench-soft/workbench-soft.github.io/pull/831)
adds eleven real editor tasks in a separate private guest workshop: inventory,
platform and ball placement, movement, rotation, Run/Pause/Reset, exact wiring,
signal debugging and successful invitation creation. Optional first-visit welcome,
persistent Help, English/Russian instructions, an illustrative preview and existing
sound/view preferences support a learner without registration.

Next is explicit after a successful action; Skip stays distinct from completion.
Stop, Restart, same-room/cross-room Resume and saved progress support interruption.
Committed edits, authoritative simulation state and successful invitation responses
determine success. The original workshop or local project remains separate, with
pending-save guards and a validated return destination. Storage failure, late
startup responses and missing prerequisites have explicit recovery paths.
The guide creates an invitation but does not send it or award campaign credit.

The first deployment, `4f9de77b1489b203f469bb339127599a0cc10192`, passed the live
W11 suite. Its W04 production check exposed a timing race in the shared test
helper: the native dialog became hidden before its queued close event restored
Help focus. [PR #834](https://github.com/workbench-soft/workbench-soft.github.io/pull/834)
waits for that focus restoration and preserves the existing focus and unchanged-URL
assertions. It adds no arbitrary delay and changes no application runtime code.
The next W07 production run exposed a second fixture race: it awaited one
peer entering Run, then asserted the other peer before that peer received the
authoritative phase. [PR #835](https://github.com/workbench-soft/workbench-soft.github.io/pull/835)
synchronizes both peers for Run, Pause and Reset while preserving the original
control, command-count, design and history assertions. Both earlier failed runs
remain in the evidence rather than being counted as passes.

Final deployed source: `d46168e9770a57fa3f8cd86db9d8d4a5d5a15db7`.
Its complete tree matches the final verified correction head `3dbacab589b93e3b68e2cb93631bc4902ec0a2ac`.
The exact diff from the first release contains the two acceptance helpers and
a behavior-equivalent browser-workflow cleanup that keeps it within 100 lines.
Application source, dependency manifests and build configuration are unchanged.

| Gate                                       | Successful evidence                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Original feature Games and Pages           | [Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47408615701), [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47408615603)                                                                                                                                                                                               |
| Original full editor and audio regressions | [Browser](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47408615739), [Chromium/Firefox/WebKit audio](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47408615696)                                                                                                                                                                     |
| Native editor accessibility                | [Eight cases](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47408615592); product source remains identical in the final release                                                                                                                                                                                                                                |
| Correction checks                          | [Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47410837953), [full browser](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47410838096), [three audio engines](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47410838298)                                                                            |
| Final phase-fixture checks                 | [Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47413769089), [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47413769144), [browser](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47413769097), [audio](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47413769302) |
| Actual final Games deployment              | [Deploy the games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47415193749/job/145330334324)                                                                                                                                                                                                                                                                 |
| Exact-source live tutorial                 | [W11 production](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47415696013); live source matched before and after acceptance                                                                                                                                                                                                                                   |
| Corrected live editor/history check        | [W07 production](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47415695921); both peers synchronized before phase assertions                                                                                                                                                                                                                                   |
| Corrected live physics check               | [W04 production](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47415696061); actual scenarios passed with the corrected helper                                                                                                                                                                                                                                 |

Games checks passed **2,792 tests / 459 files**, including **130 tutorial tests /
19 files**, plus client/Worker types, strict lint, formatting, module limits,
retained-heap gates and the production build. All 89 added or modified code/workflow
files remain within 100 lines, including blank lines; no dependency was added.
The broader browser regression assertions were preserved.

Native acceptance passed 100%, 200% and 400% zoom, light/dark forced colors,
increased contrast, reduced motion and native fullscreen. Its report contains
zero failures and zero browser errors. Reviewed 200%/400% screenshots belong to
the earlier, identical product source and retain that attribution in the evidence.

The final live tutorial covers all eleven tasks, project preservation, cancellation,
startup/storage failures, reload, resume and skipped/deleted prerequisite recovery.
Responsive header controls pass viewport, pointer-hit, clipping and 44 px checks
at 320 × 640, 390 × 844 and 667 × 375. The production artifact includes the exact
source report and 16 masked screenshots; its downloaded digest was verified and
the live layouts were reviewed. Invitation fields remain masked. Tutorial checks
use Chromium desktop and mobile browser emulation. The report does not emit a
global browser-error count; the main walkthrough separately asserts no page errors.

The initial six-module JavaScript graph measures **160,604 gzip bytes**, versus
159,176 at baseline `4d14b7e3b2ffe35b7d723935c1f47510c90267f3`: **+1,428 bytes
(+0.8971%)**. First-visit welcome, Help or active practice additionally loads the
**10,031-byte gzip** tutorial module. Observation is change-driven, with no polling
or per-frame rendering/storage writes. The local 240-part pure-observer benchmark
measured median **0.00068 ms** and p95 **0.00284 ms**, excluding DOM, storage,
network, GPU and physical devices. These are scoped measurements, not a claim
about physical-device latency.

Final Worker version: `9c262e8b-d99f-4f5b-b93e-656213014e33`. Main Pages passed its path evaluation;
its build/deployment were skipped because the application change did not affect
the separate Pages site. Final production regression outcomes and both earlier
failed runs are preserved in the
[release evidence](../../docs/evidence/kinetic-tutorial-release-d46168e9.json).

**Parent acceptance remains open.** P01 still requires the independent novice
study (at least eight of ten unfamiliar participants finish without researcher
help), first-mission timing and full landing acceptance. Other W11 progression
and platform work, physical-device and spoken-screen-reader acceptance remain
open. Guide EN/RU copy and automated accessibility checks do not establish
application-wide localization or full WCAG conformance. See the
[tutorial guide](../../apps/games/docs/kinetic-tutorial.md).

## 2026-12-07 — W09 / PRG-S04 / PRG-S07 / W14 recovery slices

**Status: PARTIAL.** The following implementation slices are merged to main:

- [#1028](https://github.com/workbench-soft/workbench-soft.github.io/pull/1028): owner cancellation of unused private invitations.
- [#1029](https://github.com/workbench-soft/workbench-soft.github.io/pull/1029) and [#1032](https://github.com/workbench-soft/workbench-soft.github.io/pull/1032): bounded streaming request bodies and Worker decoder compatibility.
- [#1035](https://github.com/workbench-soft/workbench-soft.github.io/pull/1035) and [#1037](https://github.com/workbench-soft/workbench-soft.github.io/pull/1037): coalesced jittered reconnect, visible/online recovery and negotiated heartbeat.
- [#1039](https://github.com/workbench-soft/workbench-soft.github.io/pull/1039) and [#1041](https://github.com/workbench-soft/workbench-soft.github.io/pull/1041): initial latch body metadata parity and strict test lint/format fixes.
- [#1043](https://github.com/workbench-soft/workbench-soft.github.io/pull/1043): single-flight personal credit import, bounded retries, explicit status and refresh.
- [#1047](https://github.com/workbench-soft/workbench-soft.github.io/pull/1047): authenticated legacy edit participation committed atomically with the design; restart, failed-write and viewer/anonymous negative coverage.

The [Games run for #1041](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47755234868) passed the 3,343-test suite, lint, types and Edge checks, but its deploy was superseded.
The [#1043 run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47755565162) passed site lint and Edge; Games checks were cancelled, and the shared source-line gate reported unrelated website modules.
The [#1047 cumulative Games run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47755856015) was not complete at the documentation cut.
Do not infer exact-source deployment or completed recovery acceptance from merges.

User behavior: [campaign guide](../../apps/games/docs/kinetic-campaign.md).
The parent W09/W10/W14 and PRG-S03/S04/S07 requirements remain open, including
account/profile credit delivery, secure cross-device identity, fault injection
and full 2/4/12-client recovery acceptance.

## 2026-12-08 — W12 / S02 guest profile erasure

**Status: VERIFIED — browser guest profile erasure and guarded web rollout.**
[#1254](https://github.com/workbench-soft/workbench-soft.github.io/pull/1254),
[#1261](https://github.com/workbench-soft/workbench-soft.github.io/pull/1261),
[#1264](https://github.com/workbench-soft/workbench-soft.github.io/pull/1264),
[#1266](https://github.com/workbench-soft/workbench-soft.github.io/pull/1266) and
[#1268](https://github.com/workbench-soft/workbench-soft.github.io/pull/1268)
implement revocation, cross-room discovery and resumable erasure, authenticated
deletion and explicit accessible confirmation. The historical inventory audit
[47935174846](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47935174846)
verified zero profile objects and stored objects, and 47 Worker versions and
47 deployments through the pre-profile baseline. No existing data requiring
migration was found. The initial isolated Worker acceptance
[47935073216](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47935073216)
passed its HTTP and alarm cleanup checks.

[#1319](https://github.com/workbench-soft/workbench-soft.github.io/pull/1319)
and the follow-up repairs through
[#1325](https://github.com/workbench-soft/workbench-soft.github.io/pull/1325)
add real mobile Chromium confirmation, keyboard cancellation, accessible
targets, reflow and focus restoration. The rerun of
[47979217799](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47979217799)
on `c5bd030a685b2a934c2c017da15b23d9d2cdb58e` passed formatting,
lint, strict types, 67 focused tests across 30 files, build, automated WCAG
2.2 AA checks and real deletion with two settled workshop links removed,
two devices revoked, unused transfer denied and workshop credit responses
retained. The test uses only disposable local storage.

Production transport recovered on the earlier release
`b7420acd051950b91d3fecb1c85b5261b1c52034`:
[Games 47970747299](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47970747299)
verified exact HTTP/compiled assets, socket resume and 2/4/12-peer recovery.
The subsequent [Games run 47979944133](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47979944133)
passed cumulative checks, deploy and exact-source live transport on
`87c2b2ba773ad13b530a0ac0af2169a0ed5e12b2`. Profile abuse/admission
rollout gates remain; this release did not activate the profile service.
The admission protection and deployment provisioning PRs #1328–#1331 and
external deletion page and release smoke PRs #1332–#1334 are merged.
[Isolated acceptance 47981275096](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47981275096)
passed 73 focused tests, real throttling and two-workshop deletion.
[Games 47982380470](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47982380470)
passed cumulative checks, build and exact live release `79d5906a`; the Worker
confirmed secret provisioning, both rate-limit bindings, external deletion
HTML/assets and disabled availability. The later isolated acceptance
[47981586130](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47981586130)
failed with HTTP 429 during post-cleanup revocation checks. Polling is now
bounded below the real ingress quota and browser devices use distinct
synthetic networks. [Acceptance 47985724510](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47985724510)
on `5fbb900c` passed 73 focused tests, build, both mobile browser deletion
flows, real throttling, two-device/transfer revocation and alarm-driven
cleanup. #1336 adds a bounded live revocation smoke on first activation
and a fresh historical inventory check; exact candidate acceptance must
pass before upload. [Acceptance 47986475865](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47986475865)
passed 80 focused tests, formatting, strict types, build and both deletion
flows on `c929a670`. Games 47986475872 deployed disabled bindings but failed
exact HTML verification; #1339 adds bounded propagation checks. Web rollout
keeps native profile requests explicitly disabled pending native identity
and store review.
The reviewed production activation candidate enables browser profiles and
deletion together via `kinetic-profile-production.json`; local Wrangler
configuration, native, community and publication remain disabled. The
serialized Games deployment must pass exact candidate acceptance, cumulative
checks, site lint and a fresh historical inventory before upload, then
verify live revocation and transport.

**Production evidence:** [acceptance 47989652572](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47989652572)
and [Games 47989652625](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47989652625)
both passed on `36821dcfc42095e75bcbe0bf7976b8ebe54388c2`. The isolated
Worker passed 90 focused tests in 36 files, formatting, lint, strict types,
build, mobile browser deletion, ingress limits, two-workshop cleanup,
two-device and transfer revocation, retained credits and native isolation.
Games passed site lint, Edge checks, all 3,778 tests in 736 files and build.
The serialized deployment confirmed exact-source acceptance, zero historical
profile objects and stored objects, and 56 versions and 56 deployments.
After upload it confirmed the secret and both rate-limit bindings, enabled
profile/erasure flags, canonical HTML and assets, signed-out availability,
revocation of both devices and an unused transfer for one disposable
profile, and live room recovery with 2/4/12 peers. Live revocation does not
substitute for isolated alarm-driven cleanup acceptance.

This verifies the scoped browser rollout, not all of W12 or S02/W14.
Native identity and applicable store review, community publishing and other
parent requirements remain separate; neither #390 nor #392 is closed.
See [the custom missions guide](../../apps/games/docs/kinetic-custom-missions.md).

## 2026-12-08 — W12 private publication and guarded activation

**Status: PARTIAL — private browser publication and sharing verified on production; community disabled.**
[#1378](https://github.com/workbench-soft/workbench-soft.github.io/pull/1378),
[#1380](https://github.com/workbench-soft/workbench-soft.github.io/pull/1380) and
[#1382](https://github.com/workbench-soft/workbench-soft.github.io/pull/1382)
restore mobile form visibility and explicit same-document capability opening,
including invalid fragments and cancellation of stale reads. The
[isolated acceptance 48002303143](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48002303143)
on `95bc713d8080f9e182ac16cd303a91333fd2357a` passed 110 focused tests in
44 files, strict types, lint, build, HTTP verification, real mobile Chromium
viewer/player/editor roles, local solve, remix, revocation and automated WCAG
2.2 AA checks. [Games 48002303159](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48002303159)
verified that exact deployed source, signed-out profile availability and live
2/4/12-peer recovery. Both publication flags remained disabled.

[#1384](https://github.com/workbench-soft/workbench-soft.github.io/pull/1384),
[#1387](https://github.com/workbench-soft/workbench-soft.github.io/pull/1387) and
[#1388](https://github.com/workbench-soft/workbench-soft.github.io/pull/1388)
add the explicit guarded production configuration, exact-source acceptance
requirement, shared-page release identity and bounded disposable publication
lifecycle. The [isolated job 147271062232](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48005636778/job/147271062232)
on `42c6f7604244fafc909a72ed19b7ac42136b1bf5` passed 121 tests in 48 files,
lint, strict types, build, real HTTP and browser acceptance and the new
one-profile lifecycle (three roles, rotation, revocation and deletion).
[Games check 147271185962](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48005636759/job/147271185962)
passed 3,799 tests in 742 files, lint, types, retained-heap gates and build.
The separate acceptance formatter and site-lint failed on a single formatting
line in the lifecycle test; the exact formatter correction is included in the
follow-up. The deploy was skipped and must not be reported as successful.

The formatter correction #1389 passed isolated acceptance 48009424042.
The [guarded disabled release 48009743723](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48009743723)
on `9a4edd7740f6ee8249c3ce3c4fc7d1252175dd4e` passed deployment, binding
verification and exact-source live transport; both publication flags were off.

[#1392](https://github.com/workbench-soft/workbench-soft.github.io/pull/1392)
then enabled private publication only, requiring exact-source isolated
acceptance and a bounded live disposable lifecycle while activation was pending.
[Acceptance 48010681408](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48010681408)
and [Games 48010681491](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48010681491)
both passed on `d332ab5d42b780a56de9818e4ff40a7669207803`. Acceptance passed
122 tests in 48 files, formatting, lint, strict types, build, real HTTP and
mobile Chromium roles, solving, remix and revocation. Games passed 3,800
tests in 742 files, site lint, Edge, build and deployment. The live Worker
version `6ef814af-7699-4d5f-bedc-fafacf69b992` confirmed exact-source
acceptance, active profile and admission bindings, private enabled and
community disabled, then successfully published a synthetic verified mission
with one disposable profile, checked all three share roles, rotation,
revocation and deletion, and denied the erased owner's credentials and links.
Live exact release/pages/assets and 2/4/12-peer recovery passed. Profile
erasure acceptance and W04 engine checks passed on the same commit; the
separate browser quality workflow was cancelled, not reported as passed.
The reviewed pending marker can now be cleared without disabling publication.

Remaining: community moderation and operational rollout, alternative-search
acceptance, physical-device and manual accessibility checks, native identity
and other parent W12/W14 requirements are not established by this evidence.
Keep #390 open. See [the custom missions guide](../../apps/games/docs/kinetic-custom-missions.md).

## 2026-12-08 — W12 isolated community moderation and live room incident

[#1394](https://github.com/workbench-soft/workbench-soft.github.io/pull/1394)
and [acceptance 48017696942](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48017696942)
on `45b8eaaef96ecdbe4374a30bcbfd39a6dc330aec` passed formatting, strict types,
lint, 34 focused tests in 18 files, build and real Worker HTTP moderation.
Four disposable profiles proved pending privacy, moderator/owner boundaries,
conditional decisions, quarantine and duplicate reports, erased-reporter
denial, alarm-driven owner erasure, another author's preserved revision and
withdrawal. Production community remains disabled. Browser moderation and
operational moderator provisioning are still required.

The routine post-activation deployment #1393 and its retry both uploaded
successfully and verified private enabled/community disabled. Their separate
room smoke failed with HTTP 500 / Cloudflare 1101 on both WebSocket upgrade
and anonymous membership admission. [Games 48017696945](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48017696945)
reproduced the same failure on #1394 (job 147312198595, Ray IDs
`a66a560758a08ef9-DFW` and `a66a56075deec0cd-DFW`). The runtime room source
is unchanged from the previously successful #1392 deployment. Do not infer
that the cause is a platform outage, or mark the current live transport as
verified. The independent live diagnostics workflow probes a fresh anonymous
room, queries only its synthetic Ray ID and Worker service with a bounded
read-only telemetry query, and prints only sanitized matching error evidence.
If admission recovers, it runs the full exact-release production transport
smoke; failure stays visible. No additional permissions, production flags,
room data or deployment behavior are changed by this diagnostic workflow.

## 2026-12-09 — W12 community browser acceptance and release blocker

**Status: PARTIAL — isolated HTTP and mobile community browser acceptance verified; production community disabled.**
[Community acceptance 48194361889](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48194361889)
on `b81073fcce9862fead6a02b76a16422d081e7bb4` passed formatting, lint,
strict types, 34 focused tests, build, real four-profile HTTP moderation,
quarantine, stale decision denial, owner erasure and withdrawal, plus four
mobile Chromium contexts covering consent, approval, solving, reporting
and withdrawal. [Games 48194361821](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48194361821)
passed 3,821 tests, site lint, Edge checks and build. It uploaded Worker
version `d66b8103-f6bc-420c-9a77-d335eda1c8e8` with profiles/private
publication enabled and community disabled, but failed the live room smoke
with classified 503 quota. Post-reset [diagnostics 48194465190](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48194465190)
confirmed the same classification. See [quota investigation](../kinetic-room-quota.md).
Community production moderator configuration, reviewed rollout and actual
live release verification remain separate. Keep #390 and #392 open.

## W07 / U01–U04, P03 — completion slices (2026-12-10 AEDT)

**Status: PARTIAL — all W07 coding criteria merged; manual device and accessibility acceptance open.**

Gap analysis against main `31a1ecc3`: placement preview, align/distribute/
rigid rotation, typed port authoring, Step/speed, live inspection/replay and
the forced-colour selected card shipped together in
[#858](https://github.com/workbench-soft/workbench-soft.github.io/pull/858)
and [#863](https://github.com/workbench-soft/workbench-soft.github.io/pull/863).
Issue #385 records their exact-source production acceptance on 2026-12-05;
the register line was stale. The remaining coding gaps shipped in two slices:

- [#1534](https://github.com/workbench-soft/workbench-soft.github.io/pull/1534)
  (merge `c833017b`): P03 edge markers and a Fit all count for parts and
  goals outside the view, plus a world-limit frame; U04 timeout panel with
  Fix / Retry / Hint and a paused explanation; U03 endpoint snap for long parts.
- W07 editor cues (second PR of this entry): U03 padlock outline on locked
  fixtures and a precise-entry message naming the part whose values were
  dropped; U04 "The signal stops here" in the inspection chain; P03 visible
  link limit; U01 RECONNECTING… distinct from OFFLINE.

Local evidence: typecheck, oxlint and oxfmt pass, and the targeted Vitest
suites pass. Every new string ships in 9 languages and every new module stays
under 100 lines. Precise X/Y keep explicit range validation with the stated
range instead of a silent clamp; Arrange rotation already clamps with a notice.

Not verified: physical iOS, Android and Windows touch, NVDA/VoiceOver/TalkBack
speech, native 200%/400% zoom of the new panels and novice playtests. They
need people or devices this session lacks. The Games deploy of `c833017b`
was cancelled by concurrency; the next main run failed the line ratchet
from #1538, which #1542 fixed.

## 2026-12-10 — W12 additional objectives and community rollout gate

**Status: PARTIAL — code merged; production community disabled.**

- **Objectives (P04/C04)** [#1532](https://github.com/workbench-soft/workbench-soft.github.io/pull/1532)
  lets an author add up to three deliver or topple objectives on locked
  starting parts. `machine-custom-goals.ts` drives draft creation, private
  import, player decoding, remix and server replay. Drafts without extra
  objectives keep their canonical shape and revision IDs. Forged reordered,
  moved, duplicated or unsupported objectives are rejected. New labels ship in
  all nine languages. Local evidence: 72 focused tests in 25 files, oxlint
  clean. `CustomMissionStock.a11y.test.tsx` failed once in a combined local
  run and passed on rerun.
- **Rollout gate (P04/S02)** [#1535](https://github.com/workbench-soft/workbench-soft.github.io/pull/1535)
  replaces the hard community refusal with a reviewed path: the
  `COMMUNITY_ACTIVATION_PENDING` marker, a valid moderator secret, live
  profiles, deletion and private publication, and a passing exact-SHA
  `kinetic-community-acceptance.yml` run. Disabling is an emergency kill switch.
  After deploy a read-only anonymous probe checks the live catalog, moderation
  denial and closed moderator readiness. Local evidence: 38 tests in 12 files.
  No live production call ran locally.
- **Owner switch** see "Reviewed community activation" in
  [the custom missions guide](../../apps/games/docs/kinetic-custom-missions.md).

**Delivery evidence:** [Games 48425541225](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48425541225)
on `d1b069201ca3c84f684f7c8f8bb5c72584e7e997`, which contains #1532, #1535 and
the ratchet repair #1553, passed site lint, Edge checks, all 4,460 Games
tests and deployment. The new rollout step logged
`KINETIC_COMMUNITY_DEPLOYMENT` with community disabled, no activation and the
anonymous disabled-state boundary verified; private publication and
profiles stayed enabled.

Remaining W12 work: connection budgets for custom missions, author-shared
hint or full solution, version lineage between own revisions, remix from a
community listing, translation of the older English-only custom-mission UI,
physical-device and manual accessibility checks, and the live community
activation with its post-deploy evidence. Keep #390 open.

### W04 / M06 family missions (2026-12-10 AEDT)

Audit of every M05–M06 criterion against `main` `7a6c389b`: sensors,
logic, timers, stateful parts, live switches, fields, pneumatics, balloon,
pulse button, diagnostics and causal goals are implemented, as the W04
entries above record. The one coding gap was M06's mission rule. Eight
W04 families lacked a training or combined mission: clock, switched
wheel and pressure supply (training); magnetic attraction, repulsion,
directed flow, pressure switch and limit switch (combined).

The W04 family-missions PR appends six missions with ordered evidence and
9-language text in `machine-w04-mission-copy-*.ts`. Local checks: the
coverage gate, bypass tests (the wheel turns, the goal fails) and the
authored solver test for the six missions pass, as do the literal ratchet
and catalogue audit. Main checks and the Games deploy are recorded in the
PR. Physical devices, screen readers and manual acceptance stay
**unverified**; W04 and #382 remain PARTIAL until they are recorded.

### W03 / M03–M04 mechanical catalogue (2026-12-10 AEDT)

The catalogue audit on `main` `c4044ebf` reports 229 kinds and 98 behaviour
families, above the 200-variant, 212-matrix and 60-family targets. This
session closed the three cable gaps of [the catalogue audit](catalogue-audit.md):

- **Slack pulley blocks** ([#1533](https://github.com/workbench-soft/workbench-soft.github.io/pull/1533)):
  `SlackPulleyJoint` pulls but never pushes; two blocks and two lessons.
- **Spring catapults** ([#1538](https://github.com/workbench-soft/workbench-soft.github.io/pull/1538)):
  a motorised pivot held by the release latch until HIGH; two arms and two lessons.
- **Articulated chains** ([#1555](https://github.com/workbench-soft/workbench-soft.github.io/pull/1555)):
  colliding beads joined by max-length rope joints; two beads and two lessons.
- **Follow-up fixes:** 9-language text for the new parts ([#1548](https://github.com/workbench-soft/workbench-soft.github.io/pull/1548)),
  the 100-line guard ([#1552](https://github.com/workbench-soft/workbench-soft.github.io/pull/1552))
  and the Worker typecheck that #1548 broke ([#1558](https://github.com/workbench-soft/workbench-soft.github.io/pull/1558)).

At source `1f30d834`, the audit found 229 kinds, 98 behaviour families
and zero category shortfalls. Games and Edge checks and the Games build
passed in [run 48506859879](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48506859879).
The [deployment job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48506859879/job/149016720500)
passed its production HTTP check. An independent uncached request to
`/games/kinetic/release.json` returned that exact commit.

The local Worker and two Chromium clients completed all six teaching
missions. These are the exact authored IDs.

| Family            | Mission IDs | Saved connections per mission |
| ----------------- | ----------- | ----------------------------- |
| Slack pulley      | −304, −305  | Two ropes                     |
| Catapult          | −306, −307  | One wire                      |
| Articulated chain | −314, −315  | Four links                    |

The desktop client placed and linked parts by keyboard. The test captured
2D and accelerated 3D views. The mobile viewport used touch to run the
machine, reloaded into victory, and retained the connections after Reset.
A mobile WCAG axe scan reported zero violations. The targeted suites
passed 341 tests, including the catalogue audit, all authored references,
the GPU geometry gate and the three cable families.

The same browser test now runs on main and in the quota-guarded W03
production suite. In [Games run 48509013498](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48509013498),
the build and [deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48509013498/job/149024448493)
passed at commit `343b952f`. The full local Games suite passed 4,716 tests.
On that exact production bundle, all six lessons won, saved, and restored
victory after reloading in solo mode. The browser blocked room writes
and sockets during the test. The quota-guarded live-room run,
physical-device play, and screen-reader checks are still open.
On 2:1 and 3:1 blocks, native one-way travel stops
now cap each strand if the other load reaches its sheave. In the jam
fixture, peak overrun fell from 81–182 px to under 4 px, and steady-state
overrun is under 1 px. The room reserves the pulley and both stops. Replay
engine v36 applies the fix and rejects incompatible v35 run checkpoints
under the existing version policy.

Two appended lessons exercise the M03 combined-device routes. In −316,
the ball breaks the optical beam, the delay relay powers the conveyor,
and that same ball reaches the receiver after contacting the conveyor.
In −317, the glass marble passes through the sizing gate and settles in
a padded basket while the bowling ball stays in the gate's jaws. Both
use the existing parts and count as authored examples. Reference tests
reject wiring around the relay or omitting the gate. [#1626](https://github.com/workbench-soft/workbench-soft.github.io/pull/1626)
merged these missions at `f84103fa`. All eight lessons passed together on
the local Worker and two Chromium clients, with keyboard placement,
touch Run, victory after reloading, and Reset. The complete local Games
suite passed 4,726 tests with one skip. The [main benchmark](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48511692889/attempts/2)
passed on retry. The [Games rerun](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48511692823/attempts/2)
passed site lint, Games and Edge checks, and the production build.
The hosted suite matched the local result of 4,726 passes and one skip.
The [deployment job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48511692823/job/149037634181)
verified the public HTTP release on Cloudflare version
`a50af9af-8b46-4df1-933e-2bfdec446b53`. A separate uncached request to the
production release marker returned `f84103fa1bf309df28a40f6064bb61e7af3ad771`.
On that exact released bundle, Chromium also completed all eight lessons
in solo mode and restored victory after each reload. The release marker
matched before and after the run, which opened zero production rooms.
Firefox 135 and WebKit 27.2 each completed the same eight published
IDs and restored victory after reloading. Both checked the release
marker before and after the run and opened zero production rooms.
On the same release, mobile Chromium at 390 × 844 reported zero axe
violations in both Edit and Victory for the loader and sorter. The
touch Run control completed both puzzles, and both restored victory
after reload.

The shared browser workflow stopped on a pre-existing pan-label
assertion. W03 now has a separate catalogue job in that workflow. It
runs the one-way shelf and all eight newer W03 lessons against its own
local Worker, so failures in the other browser jobs cannot block its
execution. The quota-guarded production-room test remains open.

The [catalogue job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48521319871/job/149064486143)
passed on `2c0bd08`. [PR #1653](https://github.com/workbench-soft/workbench-soft.github.io/pull/1653)
gives transient HTTP 503 responses on canonical release URLs the bounded
propagation wait. The [Games deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48521319854/job/149067319625)
passed Worker binding, publication boundary and production HTTP checks.
An independent release check matched `2c0bd08b80a0ac1e67fbcff36426ee335a0b0bed`.
This succeeded after release `bf0ab20` had served the correct build
and passed all eight solo lessons but failed the post-upload gate.

The [physical-device guide](../../apps/games/docs/kinetic-w03-device-acceptance.md)
has the reference layouts and the remaining manual checks.

Keep [W03 / #381](https://github.com/workbench-soft/workbench-soft.github.io/issues/381)
open for the remaining acceptance.

## 2026-12-10 W08/V01–V02: models, LOD, materials and motion

Branch `kinetic-w08-visual` implements the remaining V01/V02 coding criteria.
See the [plan](w08-visual-quality.md) and the [art bible](../../apps/games/docs/kinetic-art-bible.md).

- **Models** each of the 223 catalogue kinds gets a model family from its registry fields. A kind added later falls back to a bevelled block, track or wall. A unit test runs every kind and checks that each body fits its physics footprint.
- **Materials** batches share one finish per material class, at most 10 materials for the whole catalogue.
- **LOD** a part narrower than 28 screen pixels draws a plain silhouette. Mechanism details stay at every tier and zoom.
- **Lighting** High adds one 512 px shadow map on a shadow-only plane behind the parts. Low and Medium skip it.
- **Mechanism state** conveyor slats scroll with played time, and the hamster feet run from the wheel angle. Both freeze on pause. Lever fulcrum stands stay upright.
- **Parity** the 3D view paints the 2D circuit labels. `camera.test.ts` and `orientation.test.ts` keep covering projection parity.
- **Motion** a 180 ms ring marks each placement or connection. Reduced motion, runs, level loads and bulk pastes skip it. The victory card now takes 220 ms.

Frame-time bench ([raw JSON](evidence/w08-render-bench-2026-12-10.json)): 200 parts, 390×844 at DPR 3, 4× CPU throttle, headless Chromium on SwiftShader. Other agent sessions loaded the CPU, so p95 is noisy.

| Tier, zoom    | Change median / p95 ms | Main median / p95 ms |
| ------------- | ---------------------- | -------------------- |
| Low, fit      | 66.7 / 161.8           | 74.2 / 121.2         |
| Medium, fit   | 57.5 / 144.6           | 70.2 / 127.9         |
| High, fit     | 136.4 / 212.4          | 69.4 / 174.8         |
| Low, close    | 62.3 / 112.1           | 33.9 / 167.4         |
| Medium, close | 62.6 / 112.0           | 53.7 / 138.8         |
| High, close   | 176.4 / 226.1          | 49.7 / 126.8         |

- **Reading** Low and Medium stay within run noise of main. High with shadows costs about 2× on the CPU rasterizer. Auto picks High only with 8 cores and 8 GB.
- **Unverified** SwiftShader numbers don't show real phone GPU frame times. Manual comparison of the ten reference parts, physical listening and native audio interruption remain human checks.

## 2026-12-10 — W02 / PRG-S01 durable room round record

**Status: PARTIAL — contract and room integration implemented; production verification pending.**
Branch `kinetic-w02-contracts`. Contract: [room round record](room-round-contract.md).

- **PRG01 metadata** `room-round-v1` is written in the same atomic `put` as
  `room-v1`: stable room ID, mode, round ID, round number and status, level
  ID with V2 seed and versioned mission identity, immutable starting
  blueprint, attempts, first validated result, milestones and timer policy.
  Follow-up: mode names and the round ID now follow the W09 room policy
  (#1567); records saved under the first names still load.
- **Mode state** specialized, turn and competition rounds carry validated
  specializations, turn order/turnId/deadline and per-competitor summaries,
  each bounded to 12 participants. Free cooperation carries none.
- **Migration** existing rooms derive a free cooperative round once; an
  invalid record goes to `room-round-invalid-backup`; a rollback level
  change starts the next round with the same room ID. Unknown attempts
  and legacy victory runs are left empty, not invented.
- **Integration** `commitSession` and `commitRunControl` advance the round
  on level change, each new run ID and the first victory, writing the key
  only when the round changed. State frames carry `round`.
- **C04 progress** `roundCompatibility` classifies a round result as
  current or historical by mission and solver revision; only current
  results count as verification of today's mission.
- **Manifest** `worker/machine-room-durable-manifest.ts` maps 35 PRG01
  fields to durable keys; `competitorWorlds` is still owed by W09 N08.

Remaining: W09 host commands for `startRound`/`endRound`, N06–N08 runtime
behaviour, per-competitor worlds, production room verification (live room
suites run only in the daily CI sweep under the quota policy).

### W11 / P02, C05, P07 landing, map, results and native shell (2026-12-10 AEDT)

This entry's PR ships the W11 coding criteria on top of guided practice
([#831](https://github.com/workbench-soft/workbench-soft.github.io/pull/831)):

- **P02 landing:** the start dialog opens with a runnable preview and
  Continue, Campaign, Sandbox and Play together, in all nine languages.
- **C05 map and progression:** ten illustrated chapters with solved and star
  totals, a recommended path, open chapters and Skip for now.
- **Results:** stars from solve, hints and the public par, best parts and
  time, and Replay, Next, Map and Invite. W07's timeout panel covers failure.
- **P07 platforms:** Android Back closes dialogs first, local workshops
  run in the app, and resume refreshes campaign progress.

Local evidence: tsc, the W11 model, copy, skip and native-shell tests, the
catalogue sync and the architecture guard. Still **unverified**: the P01
independent human study (needs recruited players), physical Android and iOS
devices, screen readers and production smoke. Native online rooms stay
blocked on W14 identity, since membership uses same-origin cookies. Stars
stay on this device until W10 profile sync. A follow-up names each chapter
card from its own text, so axe label-in-name passes. W11 and #389 stay PARTIAL until
that acceptance is recorded.

## 2026-12-10 — W10 / PRG-S03 / PRG-S06 / PRG-S08 account sync, owner recovery and lifecycle

**Status: IMPLEMENTED — browser code merged; device, native and production acceptance pending.**
Spec entry: [10-persistent-progress](10-persistent-progress.md) "2026-12-10".
Gap analysis on `31a1ecc3` found the twelve-participant, twelve-socket and
two-sockets-per-participant policy already enforced at membership preflight and
WebSocket upgrade, with anonymous and native sockets counted individually
(`machine-peer-admission.ts`, `machine-peer-quota.test.ts`,
`machine-member-admission-quota.test.ts`). This slice adds the missing code:

- **PRG-S06 account sync** an authenticated `personal-sync` profile action keeps
  one personal progress document per guest profile. It merges completions by
  mission version and results by the campaign scoring rules, writes only on a
  content change, and returns the merged copy. Devices merge it through the
  interrupted-import journal. Synced progress stays personal and unverified and
  never touches the verified credit ledger. Bounds: 1 MiB, 1,000 completions,
  1,000 results; at most one sync per 30 seconds per open profile panel.
  Profile erasure removes the document with the other profile keys.
- **PRG-S03 owner recovery** `owner-recover` lets the guest profile linked to a
  private workshop's owner participant restore owner access. The room checks the
  profile session through the profile service, rotates the owner token in one
  write and closes sockets that used the old cookie.
- **PRG-S03 invitation cancellation** owners list unused invitations (hash-prefix
  ID, role, expiry, no token) and cancel one without revoking the others.
- **PRG-S08 lifecycle** `app-lifecycle.ts` maps `visibilitychange`, `pagehide`,
  `freeze`, Capacitor `pause`/`resume` and `@capacitor/app` `appStateChange` to
  background and foreground signals. Background pauses and checkpoints a local
  run; foreground refreshes local projects and wakes a dropped room connection.
- **Languages** every new string ships in en, ru, de, fr, es, zh, ja, ko and nb
  through feature copy modules; tests reject missing or untranslated labels.

Local evidence on the PR head: games lint, app and Worker typechecks, and the
full games Vitest suite (see the PR). New tests cover two-device merge,
idempotent no-write re-sync, forged/oversized/erased sync, owner rotation and
refusal cases, invitation listing without tokens, lifecycle event mapping and
accessible confirmation flows.

**Unverified:** native secure credential storage (profile stays disabled in
native builds; see remaining work), physical-device suspend/termination and
Android/iOS resume, screen-reader and manual keyboard acceptance, and live
production profile sync. Live room suites stay in the daily CI run because of
the Durable Object write quota.

## W16 — объёмный режим, сводка приёмки

- Базовый режим опубликован. В исходниках есть отдельная 3D-мастерская,
  кампания Into the Depth, редактор XYZ и серверный Rapier.
- Детерминизм v7 и Pages прошли на `7d4d13fe`. Games, production HTTP и все
  браузерные шарды прошли на более поздней ревизии `b1c1c379`, которая
  включает этот срез. [Детерминизм](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49568821948) ·
  [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49568821923) ·
  [Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49635145892) ·
  [браузеры](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49635145170)
- Конвейеры, регистр, управляющие схемы с памятью и односторонняя полка
  воспроизводятся в Node, workerd и трёх браузерных движках.
  [Конвейеры](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49825590597) ·
  [регистр](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49826232092) ·
  [схемы](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49827357816) ·
  [полка](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49829352362)
- На `6300f497` production HTTP подтвердил выкладку оптических устройств и
  моторных шестерён и шкивов. [Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49917723704) ·
  [оптика](https://github.com/workbench-soft/workbench-soft.github.io/pull/2502) ·
  [роторы](https://github.com/workbench-soft/workbench-soft.github.io/pull/2505)
- S3D03 и S3D08 открыты. Список оставшихся механизмов, история замеров,
  протокол физического теста и критерии закрытия W16 собраны в
  [разделе 14](14-spatial-3d.md#чек-лист-реализации-и-приёмки).
  Датированные записи ниже отражают проверки на момент соответствующего среза.

## 2026-12-10 — W16 / S3D01–S3D03, S3D06 spatial 3D core

- **S3D01 data model** shipped in [#1636](https://github.com/workbench-soft/workbench-soft.github.io/pull/1636). `Blueprint` and `Level` carry `space`; `Part` carries `z` within ±2048 and a normalized quaternion `q`, accepted only in a spatial design. Spatial records write schema 2; planar records keep schema 1, their bytes, `partSignature` and `blueprintHash` (`machine-space.test.ts`). Old clients get close code 4426 and a 9-language update notice in a spatial room.

- **S3D02 Rapier engine** `src/shared/spatial/` steps spatial designs at 1/60 s with bodies created in part ID order; `advanceRun` picks the world by `space`. `mise run kinetic-spatial-determinism` on 2026-12-10: 20 fixtures give identical position hashes at ticks 60/600/3600 in Node 24, workerd (`wrangler dev` 4.169), Chromium, Firefox and WebKit (Playwright 1.65.1). A snapshot restore continues exactly like the uninterrupted run; reversing the parts array gives the same hash.
- **Worker size, free plan** workerd refuses to compile wasm from bytes, so the Worker uses `@dimforge/rapier3d-deterministic` 0.21.0 with its `.wasm` precompiled at upload; browsers and Node load `-compat` 0.21.0 as a lazy chunk. Measured gzip: app Worker today 463 KB; the Rapier Worker bundle (wasm, glue, fixtures) 1.34 MB; together about 1.8 MB of the 3 MB free limit. The exact app Worker figure is recorded with S3D06.
- **S3D03 shapes, joints, walls** every kind gets a collider inside its W08 model and as deep as it: 15 px slabs, cylinders for round parts, balls as deep as wide (`spatial-catalog.test.ts`). Masses match the planar world, so torques, springs and fields keep their tuning. Pivots, rotors, slides, welds, ropes, springs, fans and magnets work in depth (`spatial-mechanics.test.ts`, `spatial-environment.test.ts`). `terrain` walls of section 15 become fixed convex hulls through the world depth or `size.d`. 134 kinds are ready and 102 planned: 42 signal, 23 drive, 17 device, 9 winch, 6 fluid, 5 surface. Golden hashes were rewritten for the new depth and match on all five platforms.
- **S3D06 server** the Durable Object computes spatial rooms with the workerd build of Rapier; frames add z in 1/16 px and the quaternion in int16. A checkpoint restore gives the same world hash (`worker/machine-spatial-room.test.ts`). `mise run kinetic-spatial-budget` on 2026-12-11 (Node 24): tick p99 2.8 ms at 60 parts and 2.6 ms at 120, against 30 s CPU per incoming message; 60-part frames 2833 B against 1172 B planar, 510 KB/s for 12 clients (42.5 KB/s each of the 60 KiB/s budget); app Worker with Rapier 1.78 MB gzip of the 3 MB free limit. Requests, rows and duration match planar rooms, so the free plan holds without a second Worker.

## 2026-12-10 — W16 / S3D04, S3D05, S3D07: редактор в пространстве (сессия kin-w16-editor)

- **Часть 1, DONE** [PR #1632](https://github.com/workbench-soft/workbench-soft.github.io/pull/1632):
  модули `apps/games/src/kinetic/spatial/` с тестами: виды и камера, луч на
  поверхность и сетку высоты, привязка по трём осям, кватернион с шагом 15°,
  клавиши, два пальца, пересечения с причиной, тень, линия до пола, разрез,
  оси, инспектор и тексты на 9 языках.
- **Часть 2, DONE** [PR #1651](https://github.com/workbench-soft/workbench-soft.github.io/pull/1651):
  объёмный дизайн грузит ленивый редактор. Призрак по лучу, отказ с
  причиной, перетаскивание по осям вида, ручка высоты, кольца с шагом 15°,
  клавиши, два пальца, четыре вида, разрез, тень, линия до пола, оси XYZ,
  поля x, y, z, yaw, pitch, roll.
- **S3D07, миссии** глава 12 «Into the Depth», шесть объёмных миссий:
  диагональный скат, спуск по спирали, развилка, поворот буквой Г (вместо
  домино: домино в глубине падают столбиками, цепочка не поворачивает),
  прыжок через проём, лунка в глубине. Лунка с `z` и стенками спереди и
  сзади; объёмный шаг ведёт счёт тиков, так лунка засчитывается. Эталоны
  через `verifyReference` с Rapier: выигрыш, пустое поле, без любой рампы,
  рампа над лункой, сдвиги ±4 px по x, y, z (`spatial-missions/missions.test.ts`).
- **Браузерный тест, DONE** шард `catalogue`, `kinetic-depth-smoke.ts`:
  рампа и шар в глубине попадают в лунку мышью, клавиатурой и касанием.
  Тест нашёл отказ при постановке на пол: стены в объёмной миссии теперь
  проверяются в трёх осях.
- **Ждёт** групповой сдвиг по глубине. Проверка на телефоне и экранных
  дикторах ручная, не сделана.
- **Буфер обмена, DONE** [PR #1656](https://github.com/workbench-soft/workbench-soft.github.io/pull/1656):
  копия и вставка переносят `z`, `q` и `space`; плоская комната отказывает
  объёмным деталям.
- **Main и деплой** Games и Pages зелёные на 2c0bd08b (с #1651); на
  games.workbench-soft.com лежит ленивый чанк редактора. Kinetic browser
  quality красный на main ещё до #1651 (collaboration, editor, authoring).
- **Ручные проверки** телефон, NVDA, VoiceOver, TalkBack: не проводились.

## 2026-12-11 — W17 / CH01–CH04 челленджи со стенами (сессия kin-w17)

- **CH01–CH03** в main: модель [#1640](https://github.com/workbench-soft/workbench-soft.github.io/pull/1640), проверка размещения [#1647](https://github.com/workbench-soft/workbench-soft.github.io/pull/1647), физика и показ [#1654](https://github.com/workbench-soft/workbench-soft.github.io/pull/1654).
- **CH04** глава 11 «Tunnels & Niches» в [#1668](https://github.com/workbench-soft/workbench-soft.github.io/pull/1668): 12 своих миссий, эталоны через `verifyReference`, C02 ±8 и ±5°, пустое поле и обходы проигрывают. Main Checks и Pages на 6d4a6d66 зелёные; браузерный шард `catalogue` сыграл «Kicker niche» до лунки.
- **Материалы** стен `stone`, `brick`, `wood`, `dirt`, `metal`, `rubber`; земля гасит отскок и качение. Разрушение кирпича и дерева ведёт W18 G01.
- **CH05** DONE: зоны, двери A11 и тоннель в объёме в [#1718](https://github.com/workbench-soft/workbench-soft.github.io/pull/1718) (main 019761a9, Games deploy проверен повторным прогоном 48716571609); 8 объёмных миссий в [#1724](https://github.com/workbench-soft/workbench-soft.github.io/pull/1724), 42 теста миссий, браузерный смоук `W17_CH05_MISSION` прошёл «Ceiling fan niche» до лунки.
- **Вручную** плейтесты объёмных миссий и телефон не проводились.
- **Вручную** плейтесты C02 по главе 11 не проводились.

## W01 / Q03, E03, E04 — observability, baselines and drift (2026-12-11)

- [#1529](https://github.com/workbench-soft/workbench-soft.github.io/pull/1529) `c3241a4e`:
  `KINETIC_EVENT` for room start/empty, socket join/reject/close, run
  start/end/timeout/overload and failed saves; allowlisted scalars, random
  room and run correlation, Worker version id, 120 events per name per minute.
  [Games 48336365159](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48336365159) passed, deploy included.
- [#1593](https://github.com/workbench-soft/workbench-soft.github.io/pull/1593) `6b09a6e9`:
  stored baseline `apps/games/benchmarks/kinetic-baseline.json`, frame-byte
  gate in every test run, physics p95 gate against the parent on the same
  runner. [Kinetic benchmark 48493134222](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48493134222)
  passed; its Games run was cancelled by a newer main push.
- [#1712](https://github.com/workbench-soft/workbench-soft.github.io/pull/1712) `a9009351`:
  anonymous `client_error`, `client_webgl_lost`, `client_reconnect` reports
  and a 9-language Copy diagnostics button without designs or room links.
- This entry's PR: alert thresholds and the 120 s timer drift test.

W01 stays PARTIAL. Not verified: production log queries, retention and a
dashboard (account access), WAN or real-device performance, the 100-cycle
browser memory check on devices, production capacity and rollback rehearsal.
Local timing on the shared PC swung 3x, so physics p95 only gates on CI.

## 2026-12-11 — W12 community remix, author-shared help and version lineage

- **Community remix:** [#1717](https://github.com/workbench-soft/workbench-soft.github.io/pull/1717)
  lets a community player fork a verified listing into a private draft
  attributed to its digest-checked revision, through the editor-link remix
  path.
- **Author-shared help:** [#1719](https://github.com/workbench-soft/workbench-soft.github.io/pull/1719)
  adds **Player help** to the draft: nothing, the hint, or the hint and full
  solution. The choice is part of the immutable revision. Server publication
  replays a shared solution and rejects one that fails; decoding rejects
  forged help.
- **Version lineage:** [#1720](https://github.com/workbench-soft/workbench-soft.github.io/pull/1720)
  opens a revision's private draft file as a new version with
  `previousRevisionId`. Publication rejects links to revisions the profile
  does not own, and the library shows the replaced revision.
- **Stable IDs:** drafts and revisions without the new fields are unchanged.
- **Languages:** new strings ship in all nine languages through `defineCopy`.
- **Local evidence:** 178 custom, community and i18n tests pass, with oxlint
  and tsc clean.

Remaining W12 work:

- **Connection budgets:** custom missions are still connection-free. They
  need connection placement in the player, links in attempts and drafts, and
  server replay.
- **UI translation:** the older custom-mission UI is still English-only.
- **Checks and activation:** physical-device and manual accessibility checks,
  and live community activation, remain open.

## 2026-12-11 — W09 / N06, N07, N08 and PRG-S09 game modes (session kin-modes)

- **Rules (#1574)** shared modules `machine-mode-*.ts` define the mode state
  `kinetic-mode-v1`, the specialty registry, turns, competition ranking and
  the action policy.
- **Room runtime (#1601)** `worker/machine-room-dispatch.ts` runs mode
  commands, then the mode gate, then the N01–N05 pipeline. N06 checks the
  specialties each edit touches. N07 lets only the active player build and
  hands the turn on after a commit, a pass, a server-clock expiry or 30 s away.
  N08 keeps one server world per competitor and evaluates attempts one world
  at a time; rival blueprints stay hidden.
- **Recovery (PRG-S09)** mode state, worlds, pending attempts and results
  reload after a restart; a missed turn advance reconciles from the design
  fingerprint.
- **Client** `ModePanel` beside room access: host setup, lobby with ready,
  roles HUD, turn queue with countdown, competition actions and the result
  table, in all 9 languages. Server notices arrive as codes.
- **Checks** 21 Worker mode tests (2/3/4-player turns, 2/4/12-player roles,
  turns and competition with write counts), 13 shared rule tests, the panel
  accessibility test and the room regression suite.
- **Open** live 2/4/12-player acceptance on production rooms, production
  CPU and bandwidth profiling, physical devices and screen readers. Live room
  suites stay off local runs because of the Durable Object write quota.

## 2026-12-11 — W14 / PRG-S10 security, abuse limits and write budget

**Status: PARTIAL.** Merged to main:

- [#1530](https://github.com/workbench-soft/workbench-soft.github.io/pull/1530): threat model, entry-point inventory, limits, retention and runbook in [13-security-operations](13-security-operations.md); quota spec entry.
- [#1571](https://github.com/workbench-soft/workbench-soft.github.io/pull/1571): invalid-message budget per socket (32 burst, 4/s, close 1008); per-room checkpoint write budget (450 fast checkpoints a UTC day, then one per 30 s, about 3,100 rows a day for a room running all day instead of 21,600); burn-rate issue in `do-quota-alert.yml` when today's writes project past 100,000.
- [#1602](https://github.com/workbench-soft/workbench-soft.github.io/pull/1602): `fast-check` fuzz tests for the peer message, edit envelope, run control, transport, inspection, saved-run, blueprint and room-record parsers and the private, fork and custom-mission body readers; nightly 10,000-case fuzz workflow; route security matrix over the real Worker entry (18 denied rows reach no Durable Object); `X-Frame-Options` and `frame-ancestors` on every static page.

Local evidence: the new tests pass (budget 8, fuzz and route 31, script 6); a 4,000-case protocol fuzz passed. Delivery: #1771 broke the Games deploy gate (the pre-deploy binding check required `ROOM_CREATE_LIMIT` before the deploy that adds it); [#1814](https://github.com/workbench-soft/workbench-soft.github.io/pull/1814) checks it only after deploy. Games run 48792836334 on `6022a270` passed checks and deployed version `f510969f`, with all three rate-limit bindings confirmed. `games.workbench-soft.com` serves the hashed script policy, and five live pages loaded in Chromium with no policy violation. Kinetic browser quality fails on main for reasons outside W14: the `Balls` library locator since `e02c9682` and a progress text wait since W13 #1789.

Later the same day:

- [#1771](https://github.com/workbench-soft/workbench-soft.github.io/pull/1771): private room creation and forks limited to 20 a minute per source network (`ROOM_CREATE_LIMIT`, HMAC key, 429 with the message in all 9 languages); the deploy check requires the binding.
- [#1786](https://github.com/workbench-soft/workbench-soft.github.io/pull/1786): `script-src 'self' 'wasm-unsafe-eval'`, the visit counter host and the SHA-256 of every built inline script. A local Worker served the build; six pages, the Kinetic editor included, loaded in Chromium with no policy violation.

Open: production load, eviction and WAN gates, and live verification of the write budget and the room creation limit against daily analytics. #392 and #408 stay open.

## 2026-12-11 — W12 custom-mission and community UI in 9 languages

- **Errors** [#1737](https://github.com/workbench-soft/workbench-soft.github.io/pull/1737): shared rules and the custom and community clients throw `custom-error:<code>`; `customErrorText` shows them in the person's language (51 codes, 9 languages).
- **Screens** authoring [#1733](https://github.com/workbench-soft/workbench-soft.github.io/pull/1733), sharing and publication [#1731](https://github.com/workbench-soft/workbench-soft.github.io/pull/1731), community [#1734](https://github.com/workbench-soft/workbench-soft.github.io/pull/1734) moved their text into `defineCopy` catalogues. The player screens PR was still in progress at this entry.
- **Left** mechanism category names from `PARTS`, the "Custom" tab label in `CampaignTabs.tsx`, worker HTTP bodies (not shown on screen) and a look at each screen in a second language.

## 2026-12-11 — W09 / N01–N05 collaboration core, PRG-S02/S04/S05

Main `378f713c` contains every PR below; its [Games run 48762297777](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48762297777) passed checks and deploy.

- **Room rules and gate** [#1567](https://github.com/workbench-soft/workbench-soft.github.io/pull/1567), [#1575](https://github.com/workbench-soft/workbench-soft.github.io/pull/1575): the owner sets who may run, reset and change the mission; every edit, run and transport command passes one gate (role, owner policy, mode rules). Rounds and turns belong to the N06–N08 mode record. Tests cover 2/4/12 concurrent members, 100 sequential edits, same-part conflicts, delete without resurrection, a failed commit retried once and simultaneous mission changes.
- **Presence and soft leases** [#1596](https://github.com/workbench-soft/workbench-soft.github.io/pull/1596): selections and drags per seat, 8 s expiry, a notice on shared parts; no storage writes.
- **Activity, named snapshots, roles** [#1729](https://github.com/workbench-soft/workbench-soft.github.io/pull/1729), [#1743](https://github.com/workbench-soft/workbench-soft.github.io/pull/1743): last 32 edits with who, what and when (0 extra rows), 8 snapshot slots (2 rows per save), announced restore with an automatic backup, read-only demotion and ownership transfer.
- **Resume and stale frames** [#1598](https://github.com/workbench-soft/workbench-soft.github.io/pull/1598): the server answers resume from edit, run and transport receipts without writes; frames carry the round; clients drop other-round frames and request a snapshot on a gap.
- **Offline outbox** [#1727](https://github.com/workbench-soft/workbench-soft.github.io/pull/1727): up to 32 queued single-part edits per room and participant in IndexedDB, sent one at a time; a reject turns the rest into drafts.
- **Left** placement, group, history and fragment actions stay single-flight; edits cannot start while offline; the client run outbox sends no resume; PRG-S05 live restart/hibernation and 2/4/12 latency/rollback on production rooms stay with the daily CI sweep (#1450, #1459). Browser, device and screen-reader acceptance is **unverified**.

## 2026-12-11 — W10 / PRG-S03 native secure profile credentials

**Status: IMPLEMENTED — code merged; physical-device Keystore/Keychain acceptance pending.**
Spec entry: [10-persistent-progress](10-persistent-progress.md) "2026-12-11".

- **Storage** `@aparajita/capacitor-secure-storage` 8.0.1 keeps the guest profile
  credential in the Android Keystore or iOS Keychain. Without the native plugin
  the profile stays disabled and no request leaves the app.
- **Transport** native profile calls use `CapacitorHttp` with a bearer
  credential; the Worker adapter `machine-profile-bearer.ts` maps it to the
  existing cookie path before ingress and returns new credentials in a header.
  Requests carrying a cookie or a browser origin are refused.
- **Scope** workshop link, unlink and owner recovery stay web-only; the app hides
  those controls because native rooms join with anonymous sockets.
- **Evidence** Vitest covers the adapter (rewrite, refusals, credential header),
  the native transport and the credential store. The isolated native-bridge
  acceptance still proves a bundle without the plugin never calls the API.

**Unverified:** Keystore/Keychain behaviour on physical Android and iOS devices,
native HTTP against production, and the Play Data safety update (in TODO.md).

## 2026-12-12 — W12 connection budgets and translated UI deployed

Main `6022a270` contains every W12 PR from 2026-12-11. Its
[Games run 48792836334](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48792836334)
passed site-lint, check (edge), check (games) and deploy.

- **Connection budgets:** [#1730](https://github.com/workbench-soft/workbench-soft.github.io/pull/1730),
  [#1735](https://github.com/workbench-soft/workbench-soft.github.io/pull/1735) and player connections
  [#1788](https://github.com/workbench-soft/workbench-soft.github.io/pull/1788) are live.
- **Languages:** custom-mission and community screens, including the player
  ([#1738](https://github.com/workbench-soft/workbench-soft.github.io/pull/1738),
  [#1777](https://github.com/workbench-soft/workbench-soft.github.io/pull/1777)), are live in 9 languages.
- **Main repairs:** [#1810](https://github.com/workbench-soft/workbench-soft.github.io/pull/1810) updated the
  time-limit notice test after #1776. [#1814](https://github.com/workbench-soft/workbench-soft.github.io/pull/1814)
  moved the `ROOM_CREATE_LIMIT` check after the deploy, since #1771 had
  blocked every deploy before wrangler started.
- **Community:** the deploy log shows `community: disabled`, `listings: 0`.

**Unverified:** physical-device and manual accessibility checks, and live
community activation, which waits for the owner switch.

## 2026-12-12 — W13 / A01, U01–U04 accessibility and 9 languages (#391)

Every Kinetic string a person sees now ships in en, ru, de, fr, es, zh, ja, ko
and nb, including server, run-issue and replay errors. About 60 W13 PRs merged
from 2026-12-10 to 2026-12-12; the full list is on
[#391](https://github.com/workbench-soft/workbench-soft.github.io/issues/391).

- **Guards:** [#1531](https://github.com/workbench-soft/workbench-soft.github.io/pull/1531)
  adds `defineCopy`, `catalog-sync.test.ts` (shape, placeholders, plural
  arity, leftover English in every language) and the literal ratchet
  `literal-ratchet.test.ts`. A new or changed string fails until all 9
  languages ship. `part-text-copy.test.ts`, `part-terms-copy.test.ts` and
  `mission-text.test.ts` do the same for part, setting and mission data.
- **Picker:** [#1573](https://github.com/workbench-soft/workbench-soft.github.io/pull/1573)
  adds the Language setting (`?lang=`, `wg-lang`, `<html lang>`), each option
  marked with its own `lang`.
- **Editor and components:** copy modules, editor modules and components in
  groups g1–g6 (for example #1597, #1739, #1792, #1600, #1823, #1594, #1831,
  #1741, #1798, #1599, #1838, #1802, #1842). The three Kinetic pages swap
  their chrome through `page-chrome-copy.ts`.
- **Server text:** [#1776](https://github.com/workbench-soft/workbench-soft.github.io/pull/1776),
  [#1782](https://github.com/workbench-soft/workbench-soft.github.io/pull/1782) and
  [#1791](https://github.com/workbench-soft/workbench-soft.github.io/pull/1791)
  send codes beside the English Worker text; `server-text-copy.ts` and
  `run-issue-copy.ts` map 37 server codes and 30 run issues on the client.
- **Data:** 306 part kinds, 13 settings and 11 materials (#1774–#1830);
  1,663 mission strings per language (#1841, #1845, #1850), with the Worker
  serving curated construction hints in the client's language.
- **Last sweep:** [#1853](https://github.com/workbench-soft/workbench-soft.github.io/pull/1853)
  maps the replay capture errors and localizes part names in V2 hints.
- **Literal count:** 2,337 counted literals at the start, 1,421 now. The rest
  is English source data the catalogues and Worker read, Worker text no client
  shows, caught internal errors and page meta; `specs/kinetic-localization.md`
  breaks it down. The ratchet stops it from growing.
- **Bugs fixed on the way:** `ArrangeRotation` cleared its draft only on the
  English result; `CanvasConnectionAction` hard-coded `lang="en"`.
- **WCAG automation:** `a11y:coverage` (`wbs-a11y check dom src/components/kinetic`) failed on 60 test files and 3 newer ones; #1855–#1858, #1877, #1878 and this PR give each rendered interaction its own `describe`, `beforeEach` and awaited axe test, and the Kinetic editor accessibility workflow now runs the gate. Logic-only suites moved to `src/kinetic`.
- **Main repairs from W13:** #1797 (101-line Worker file), #1846 (optional
  sensor mass in `signal-model.ts`), #1851 (de-DE starter smoke waited for the
  English `RUNNING`).

Evidence: Games checks and the Pages deploy passed on `7c15b073` (all string groups merged) and `c07a5002` (accessibility batches); main Games passed again on `2991f44c`.

**Unverified:** native-speaker review of all 8 translations (machine and
agent written), NVDA, VoiceOver and TalkBack spoken navigation and live
announcements, Windows high-contrast themes on real hardware, and touch
parity on physical phones and tablets. No screen was checked by a person in a
second language.

## 2026-12-12 — guest profiles, publication and community deleted

[#1883](https://github.com/workbench-soft/workbench-soft.github.io/pull/1883)
deleted the profile, publication, share link and community code.
[#1884](https://github.com/workbench-soft/workbench-soft.github.io/pull/1884)
restored a copy key that #1882 removed, which had blocked every deploy.
[Games run 48974273568](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48974273568)
on `b4faabe9` passed every check and deployed Worker version
`5fd46563-c001-4549-81c3-15fd65c4e082`.

- **Data:** the deploy has no `PROFILES` binding, so migration `v4` deleted
  the `MachineProfile` class with every stored profile.
- **Live:** `/games/kinetic-profile/` shows the removal notice,
  `/games/kinetic-shared/` answers 404, and the profile API is gone.

**Unverified:** physical-device checks of the Android and iOS builds without
the secure storage plugin.

## W03 source audit and release acceptance (2026-12-15)

**W03 remains PARTIAL.** M03/M04 implementation and source coverage are in main. Live-room and physical-device acceptance remain open.

### M03 catalogue

The latest recorded source inventory contains 306 part kinds. The current family registry maps 142 behavior families across the core, goal, linear, passive, signal, toy and W18 categories. The original M03 matrix totals 212; the extended audit totals 246.

`apps/games/scripts/kinetic-catalogue-audit.test.ts` checks the 200-kind, 60-family and category minimums. It also checks that each registered kind belongs to exactly one family, with no duplicate, unknown or unassigned kinds. The test pins the extended matrix target at 246.

### M04 mechanical slices

- **Rack drive:** #600 preserves W04 settings and adds the rack transmission.
- **Rigid joints:** #755 adds fixed and powered WeldJoint brackets, saved links and two lessons.
- **Reversible winch:** #774 adds bounded payout and retrieval training.
- **Friction clutch:** #797 adds torque-limited slip and overload training.
- **Cable and spring breadth:** #1502 adds 2:1 and 3:1 lifting ratios and preloaded springs; #1533 adds pull-only slack pulleys; #1538 adds releasable spring catapults; #1555 adds articulated chain beads.
- **Cable safety:** #1619 bounds payout under a jammed load and tests all three hoist ratios.

### Verified browser and release evidence

- **Cable lessons:** #1618 passes all six cable lessons in the local-Worker Chromium browser suite.
- **Exact release:** #1635 records all eight W03 lessons winning and restoring victory in the deployed single-player app at `f84103fa`.
- **Cross-engine:** #1641 records all eight lessons in Firefox and WebKit. Mobile Chromium reports zero axe violations in Edit and Victory for both combined lessons.
- **Independent browser gate:** #1643 moves the W03 shelf and eight mechanical lessons into their own catalogue shard.

### Remaining acceptance

- **Production room:** VERIFIED on 2026-12-16 in [W03 production run #49765676757](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49765676757) against deployed Games SHA `b1c1c379ec9ecb25cf0e01630f12b04c3f94a202`. Deployment source verification, live quota guard (`rows=332`, `max=50000`, `run=true`) and `production-w03` all succeeded. The exact-source Playwright smoke reported real placement and keyboard connections, shared torque settings, touch clutch engagement and slip, release/coasting, reconnect/reset, 2D and accelerated 3D, both clutch and W03 mechanical lesson victories, persisted connections/victory, mobile axe scan, and matching live release markers before/after. Devices were desktop browser and mobile browser emulation, **not physical phones**. The daily sweep and quota guard remain enabled.
- **Physical devices:** Android Chrome and iOS Safari placement, connection, 2D/3D, Run, Reset and overlay checks remain pending.
- **Assistive technology:** TalkBack, VoiceOver, desktop screen-reader navigation, visible keyboard focus and the two-device reconnect/reset scenario remain manual checks. Follow `apps/games/docs/kinetic-w03-device-acceptance.md`.

The earlier December 10 gap list is historical. This entry supersedes its open M03 category, slack-pulley, catapult and chain items.

## 2026-12-17: five-lens audit fixes (#1854)

**VERIFIED** on `2416bb28`: all nine main runs passed and [Games run 49963962300](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49963962300) deployed it.

- **Rounds:** mission loads and snapshot restores are refused mid-round. Attempts on 3D missions finish. The lobby lists everyone who can edit, and results show only this round.
- **UX:** the host can leave free cooperation. The star rule has plural forms in 9 languages. The Ready toggle keeps one name.
- **Cost and speed:** a member-room edit writes 8 Durable Object keys instead of 11. Search re-renders only changed library tiles.
- **Tests:** the 100-line guard scans subfolders, and six slow suites run as smaller tests.

Open from the audit, rechecked on `2db37585`:

- [x] MODE1: `kinetic-mode-v1` is the only record of the room's game mode. Depends on: none. Today `room-policy-v1` and `room-round-v1` hold a mode too, and production only writes `free` there. Remove the unused role, turn and competitor state from `room-round-v1` and the mode registry from the policy gate. Keep writing `mode: 'free'` so an older build can still read both records. Acceptance: no code reads a game mode outside `kinetic-mode-v1`, old records load, and a stored record with an unknown mode stays read-only. Tests: room round, policy and mode suites. State: verified. Evidence: #2570, live on `b26661da` with Games, browser quality and benchmark runs green; 148 tests in the room round, policy and mode suites pass. The round record keeps `mode: 'free'` and drops role, turn and competitor state; `startRound` and `endRound`, used only by tests, are gone. A stored round or policy in another mode leaves the room read-only and the record as stored.
- [x] First-load size: LOAD1 to LOAD3 in [Kinetic first load](../kinetic-first-load.md). Menu 207 KB, inside the 300 KB budget. Workshop 378 KB, 78 KB over because of the mission data, recorded there.

Two findings need no work. A bare address opens the menu and joins no room (#1873 to #1882). A spatial backup passes the local run check (#2305).
