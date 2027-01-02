# Kinetic Studio — Production Readiness & Master Roadmap

Status: normative implementation specification, revision 4, 2026-12-03.
Repository: workbench-soft/workbench-soft.github.io; application: apps/games.
Production: <https://games.workbench-soft.com/games/kinetic/>.

## 0. Как пользоваться спецификацией

Это единый источник требований для всех параллельных сессий. Не считать
наличие PR, интерфейса или теста отдельной функции доказательством полной
готовности продукта. Перед работой прочитать этот индекс и соответствующий
раздел, сверить main, открытые PR и фактический код. Идентификаторы задач
стабильны; в PR указывать ID, критерии приёмки, результаты тестов, ограничения.

- [01. Продукт, режимы и игровой цикл](kinetic-studio/01-product.md) — P.
- [02. Физика, механизмы и каталог](kinetic-studio/02-mechanisms.md) — M.
- [03. Кампания и генератор](kinetic-studio/03-campaign.md) — C.
- [04. Редактор, дизайн, 3D, звук и accessibility](kinetic-studio/04-experience.md) — U, V, A.
- [05. Коллаборация, хранение и безопасность](kinetic-studio/05-collaboration.md) — N, S.
- [06. Архитектура, производительность, тесты и релиз](kinetic-studio/06-engineering.md) — E, Q.
- [07. План параллельных сессий и критерии выпуска](kinetic-studio/07-execution.md) — R.
- [08. Актуальный статус и доказательства](kinetic-studio/08-status.md) — текущий срез, незакрытые задачи.
- [09. Полная спецификация игровых режимов multiplayer](kinetic-studio/09-multiplayer-modes.md) — N05–N08, обязательные P1.
- [10. Сохранение прогресса, восстановление и оставшиеся работы](kinetic-studio/10-persistent-progress.md) — PRG01–PRG05, обязательный P0 для всех режимов.
- [11. Единый реестр задач и параллельных сессий](kinetic-studio/11-task-register.md) — все 25 issues, зависимости и текущий статус.
- [Актуальная граница: прогресс на устройстве](kinetic-device-only-progress.md) — решение владельца от 2026-12-12 имеет приоритет над прежними требованиями P04/P05, W10/W12 и PRG-S03/S06/S07/S10. Профили, публичная публикация, новые ссылки на опубликованные миссии и community выведены из scope; приватные комнаты, локальные миссии, прогресс и восстановление остаются обязательными.
- [14. Объёмный 3D-режим](kinetic-studio/14-spatial-3d.md): S3D01–S3D08, пакет W16, P1.
- [15. Челленджи со стенами, нишами и лункой](kinetic-studio/15-walled-challenges.md): CH01–CH07, пакет W17, P1.
- [16. Полный набор жанра](kinetic-studio/16-genre-parity.md): G01–G14, пакет W18, P1.
- [Мобильный UX и свободное игровое поле](kinetic-studio/mobile-ux.md): KUX01–KUX06, P0, приоритет владельца от 2026-12-13.
- [Завершение мобильного игрового опыта](kinetic-studio/mobile-ux-follow-up.md): KUX07–KUX11, продолжение KUX01–KUX06 от 2026-12-14.

Обозначения: P0 — блокер полноценного production-релиза; P1 — обязательная
функция целевого продукта; P2 — дальнейшее развитие после v1, не обещать
как уже реализованное. Числовые цели и приоритеты ниже являются инженерными
целями этой спецификации, а не измеренными текущими результатами. Изменять
их только с обоснованием в PR. Маркировать DONE лишь после приёмки.

## 1. Целевой продукт

Самостоятельная игра в духе The Incredible Machine, не копия её ассетов,
названия, уровней или интерфейса. Игроки строят причинно-следственные машины
из физически различающихся деталей: от простого падения шарика до
многостадийной электрической, механической и пневматической цепи. Игра
объясняет правила через эксперимент, даёт несколько решений там, где это
интересно, и требует конкретного механизма там, где в этом состоит твист.

Кампания от простого к сложному, минимум 100 вручную спроектированных,
проверенных миссий, генератор практически неограниченного числа заданий,
песочница, редактор собственных задач, совместное строительство в комнате.
Четыре обязательных сетевых режима: свободная кооперация (default),
кооперация по специализациям, пошаговая кооперация, соревнование с
отдельными конструкциями и одинаковой задачей. См. N05–N08.
Целевой каталог: не менее 200 действительно полезных вариантов деталей,
не менее 60 различных семейств поведения; одни цветовые скины не считаются.
Один и тот же функционал на desktop/mobile web, Android/iOS там, где
доступно приложение. Все детали имеют полноценное трёхмерное представление,
камера вращается вокруг рабочей плоскости; 2D является равноценным режимом.
Физика v1 планарная 2D с 3D-рендерингом. Решение владельца от 2026-12-10:
игра получает объёмный режим (`space: 'spatial'`) с настоящей 3D-физикой на
Rapier, где детали стоят в пространстве и шары катаются в трёх измерениях;
планарные миссии и сохранения остаются на Planck. Пока S3D08 из
[раздела 14](kinetic-studio/14-spatial-3d.md) не принят, объёмная физика
не считается выпущенной.

## 2. Исторический baseline и текущий статус

Исторический срез ниже сохранён для сравнения. Актуальный срез main,
доказательства PR/CI/deploy и оставшиеся задачи — в [08-status.md](kinetic-studio/08-status.md).
Новые подтверждённые факты имеют приоритет над историческим описанием.

Срез main после PR #350, commit 55184d4e5b3faa705a74aecac1a6881a22ddfc6c.
Предыдущий PR #340 опубликован (Games run 47010644351). PR #350 смержен,
Games run 47013812796: проверки игры, edge, lint и production deploy
успешно завершены. Браузерный тест
47013606075 и игровой CI 47013605944 прошли; общий Pages CI имел отдельные
ошибки Paint, не считать это зелёным состоянием всего репозитория.

- Каталог: 59 типов по текущим machine-catalog, circuit и transmission
  каталогам. 24 авторских миссии, 3 старые классические; 100 тестовых
  примеров каждого из трёх генераторов (Gravity, Remix, Power Lab).
- 165 игровых тестов на последнем проверенном PR, в том числе архитектурный
  лимит 100 строк для охваченных модулей и browser smoke с двумя клиентами.
  Это не доказательство полного WCAG, нагрузочного SLA или ручного UX.
- Планарная физика Planck, фиксированный шаг 60 Hz, серверные кадры 15 Hz,
  лимит 240 деталей, 12 WebSocket в комнате; Cloudflare Durable Object
  хранит blueprint, revision, level, won. Сеанс симуляции ограничен 120 с.
- Есть материалы, упругость, трение, поворотные рычаги, моторы, конвейеры,
  вентилятор, магнит, датчик, реле 0.35 с, AND/OR/NOT, шестерёнки, шкивы,
  переключаемые приводы, цели доставки/опрокидывания/вращения/остановки,
  причинная проверка взаимодействий, подсказки, ограниченный инвентарь.
- Есть 2D canvas, лениво загружаемый Three.js, инстансинг, орбитальная
  камера, процедурный хомяк в колесе, opt-in Web Audio, управление мышью,
  touch и клавиатурой, совместные курсоры, сохранение в комнате.
- Нет подтверждённого полного набора функций из этой спецификации. В
  частности: генераторы во многом используют шаблоны и перенос координат;
  отсутствует зрелый каталог, собственный редактор уровней, полноценная
  прогрессия/сохранения, доказанная надёжность сети при сбоях, роли и
  история правок, профилирование на реальных устройствах и арт-полировка.
  Сверить фактическое наличие каждого пункта перед реализацией.

## 3. Неприкосновенные принципы

- Реальная механика, а не декоративные кнопки и scripted победы.
- Сервер авторитетен для совместной физики, инвентаря, прав, результата.
- Стабильные ID деталей, миссий и протоколов; миграции старых сохранений.
- Доступность и mobile parity с самого начала; не после завершения графики.
- Малые модули с одной ответственностью, предпочтительно <=100 строк.
- Интерактивные DOM-панели последовательно переводить на существующий
  Preact; Astro остаётся оболочкой, EditorState — единым источником
  клиентского состояния, Canvas/Three/Planck и сервер не зависят от UI.
- Использовать зрелые библиотеки, когда они решают задачу лучше; не
  добавлять тяжёлый фреймворк или CRDT без доказанной потребности.
- Каждый новый механизм включает физику, визуализацию, каталог, описание,
  управление, тесты, доступность, ограничения и учебную задачу.
- PR, CI, merge, подтверждение production-деплоя; не ослаблять проверки.
- Отдельные пакеты задач, не перезаписывать параллельные изменения Paint
  и других приложений. Не мержить конфликт или красный обязательный чек.

## KAN. Kinetic for Android

Keep the website and Workbench Games working independently. Reuse the Capacitor
project in `apps/games` and bundle the same 2D and 3D game.

- [ ] KAN01. Install `com.workbenchsoft.kinetic` alongside Games. Cold launch
      opens the local Kinetic menu offline. Keep saved missions across upgrades.
- [ ] KAN02. Reserve space for an AdMob banner only in the Android menu.
      Respect consent and privacy choices. Hide ads during play and editing.
      Use test units for development. An unavailable ad must never block play.
- [ ] KAN03. Build a signed APK and AAB with separate Kinetic IDs. Check launch,
      rotation, consent and offline play on Android before publishing. Verify the
      release and check that the website and Games still open normally.

- [x] KAN01a. Stage a separate Android project. The fixture test in
      `apps/games/scripts/check-kinetic-android.mjs` checks the package, local entry,
      original Games entry and rejection of missing or reused Games credentials.
- [x] KAN02a. Connect menu ads to the shared consent gate in the Android build.
      Focused TypeScript and Oxlint checks passed. Device checks remain open.

- [x] KAN02b. All nine focused AdMob tests passed, including blocked consent,
      consent after the form and leaving before a pending ad appears.
- [x] KAN03a. [Android build](../.github/workflows/kinetic-android.yml) on main.
      The live web release reported ff57aa78 after the Android integration.

- [x] KAN03b. [Test APK](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52695653049)
      built successfully. The packaged entry points at Kinetic.

- [x] KAN02c. Render the privacy and developer controls with Preact. The
      Android catalogue covers all nine game languages. The menu script has
      zero hard-coded English labels and passes the DOM write check.

- [x] KAN01b. [Android 15 launch](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52698539561)
      installed the test APK, launched the Kinetic package with airplane mode
      on and Wi-Fi off, and found the menu in the accessibility tree.
      [Games checks](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52697001035)
      passed, including accessibility. Web production served 2e9a2871.

The dedicated Android signing credentials are configured. The
[Android release](https://github.com/workbench-soft/workbench-soft.github.io/releases/tag/kinetic-v2027.01.02.55)
contains a verified APK for `com.workbenchsoft.kinetic`. The signed build
must open the offline menu in an emulator before automatic publication.
Physical consent, rotation, banner removal and upgrade checks remain open.

## Android release readiness

- [x] KAN04. Build on game changes. Publish a signed Kinetic APK from trusted
      main when keys and dedicated IDs exist. Keep test packages out of releases.
- [ ] KAN05. Use the same Kinetic mark on the launcher and splash, with
      adaptive masking. Leave Games branding unchanged.
- [ ] KAN06. Offer one permanent ad removal purchase with the store price.
      Restore ownership after reinstall, tolerate offline starts and cancellations.
- [ ] KAN07. Offer updates on launch, resume and manual checks in direct APKs.
      Show transfer progress, cancellation and mobile network consent. Keep all
      external installation permissions and update code outside the Play AAB.

- [x] KAN04a. Added a main-only publisher with separate signing and write permissions. YAML and shell syntax passed. Publication needs signing credentials and both AdMob IDs.

- [x] KAN05a. Added adaptive and legacy launcher resources and the launch theme foreground. All four XML resources parsed and the packaging fixture passed.

- [x] KAN06a. Connected non-consumable remove_ads, localized store price, purchase restoration and cached offline ownership. Strict TypeScript and all 12 focused tests passed. Play sandbox confirmation remains open.

- [x] KAN07a. Separated APK and AAB builds, added the Web App Update adapter, persisted Android transfers, metered prompts, cancellation, release selection and package checks. All 14 focused tests and strict TS passed. CI verifies compiled packages.

- [x] KAN04b. Added separate store copy in all nine locales, direct-update privacy text and vault inventory. Checked store text lengths and unique secret names. No account values were committed.

- [x] KAN07b. The compiled package audit passed in [Android CI](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52765179350). The settings and floating controls share transfer state. 16 focused tests passed.

- [x] KAN07c. All 20 focused tests passed, including three accessibility audits. The repository checker reported zero missing checks. [Build 13](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52765875445) opened the direct APK offline. No production signing or ad IDs were present.

- [x] KAN07d. Keep the APK progress and cancel controls during a failed Android status read. Retry after five seconds. Two regression tests reproduced the failure and now pass with seven store and release tests.

- [x] KAN07e. Compare saved APKs with the installed Android build before showing progress or offering installation. Four regression cases failed before the fix. All seven transfer tests passed, including confirmation for a newer build.

- [x] KAN07f. Keep the download ID if Android rejects cancellation. Refresh the controls so the user can retry. A Java harness reproduced the lost ID and verified the retry. The controller test also failed before the fix and passed after it.

Next Android action: verify updates over an existing signed installation and Play billing with configured accounts.

## Kinetic on the mobile stores

### One-pager

- **Goal** publish standalone Kinetic on Google Play and the App Store with a menu banner.
- **Build** reuse the Games Capacitor projects and the separate Android package.
- **Ads** use the Kinetic AdMob app and banner for each platform. Keep the workshop and campaign free of ads.
- **Review** verify native launch, consent and progress before each store submission.

### Current behavior and scope

The Android build stages `com.workbenchsoft.kinetic` with an offline game entry and a consent-aware menu banner. The [Android workflow](../.github/workflows/kinetic-android.yml) keeps the Play bundle separate from the direct APK. The existing iOS app belongs to Workbench Games. Baseline: `e18efd19fdea5cf1ec2c0e6dea20da64614520c8`.

Keep the Games apps and web entry points on their existing identities. Kinetic keeps missions on the device. Its menu can show a banner after the platform consent check. Ads must fail open for gameplay when the device is offline or Google returns no ad. Test builds use Google demo units. The production iOS app uses `com.workbenchsoft.kinetic` and does not request permission for cross-app tracking.

### Delivery and acceptance

- [ ] KMS01. Connect the Android AdMob app and menu banner to the dedicated build. Verify a signed AAB, offline launch, consent, purchase and restore. Use the existing Play listing and `remove_ads` product. Confirm the production listing.
- [ ] KMS02. Stage the iOS Capacitor app with a separate identity and the local Kinetic entry. Apply the Kinetic icon and launch artwork. Use the iOS AdMob IDs and the shared consent gate. Verify the cold launch, play and background behavior on the simulator.
- [ ] KMS03. Archive the iOS build with Xcode 26 or later and upload it to App Store Connect. Supply standalone screenshots, localized metadata, age rating, review notes and the App Privacy disclosures. Verify the public App Store listing.
- [ ] KMS04. Publish the Kinetic consent settings in AdMob. Link both public listings, verify `app-ads.txt` and confirm the app readiness states.

### Continuation

Created on 2026-12-31. Android and iOS AdMob app records and menu banners exist. The Play Console search returned no Kinetic record. App Store Connect returned a sign-in page. KMS01 and KMS02 can proceed independently.

The iOS branch stages the shared Capacitor project with the Kinetic identifier,
local entry page and launcher art. Its simulator uses test ads. The workflow
requires a passing launch and workshop smoke before it starts the upload job.
The staging fixture verified the bundle identity, local entry, live AdMob ID
and opaque 1024 px icon. Seven isolated consent and purchase tests passed.
The App Store purchase uses `kinetic_remove_ads`. StoreKit sandbox tests,
privacy disclosures and the live store submission are still open.

For KMS01 Play screenshots, run Kinetic Android on main with `screenshots`
enabled and `release` disabled. The test build captures the menu, workshop
and parts library. After dismissing the workshop hint, the capture opens the
editor's **Parts** control by its exact accessible name.

KMS04 progress on 2026-12-31. AdMob published Kinetic GDPR for Android and
iOS with a direct opt-out. The domain listed for Kinetic returned 404 for
`app-ads.txt`. The Games build now copies the studio's publisher file to
the domain root. Both AdMob listing links and readiness checks remain open.

- [x] KMS02a. Check current StoreKit entitlements on launch and restore.
      Reject revoked purchases and accept a later repurchase. Both new iOS
      regression tests failed before the fix. All five mocked store tests now pass.
- [ ] KMS02b. Verify purchase, refund, relaunch and repurchase in the StoreKit
      sandbox. Confirm the menu banner follows the current entitlement.
- [x] KMS02c. Run the iOS smoke workflow when shared purchase or ad code
      changes on main. Run both store test suites before the simulator build.
      The workflow passed actionlint and the five isolated tests passed locally.
      Confirm the simulator result on main before submitting the app.
- [x] KMS02d. Verify the workshop survives a trip to the iPhone Home Screen.
      [Run 52925851855](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52925851855)
      built and launched Kinetic. Maestro rejected the resume command before
      running the flow. The flow now uses Home and launches without stopping
      the app. The same workshop must remain open after resume.

[Run 52929369496](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52929369496)
ran Maestro after the parser fix. The screenshot confirmed that the US
privacy form closed, but its former button remained in the accessibility
snapshot. The test now waits for the transition and requires a successful
tap into the workshop before checking resume.

[Run 52932794118](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52932794118)
reached the workshop, but Maestro could no longer find the menu button
while retrying its tap. The flow now uses the workshop screen to verify
navigation and still requires that screen after returning from Home.

[Main run 53039512594](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/53039512594)
passed the iPhone smoke. It launched version 1.0, opened the workshop after
the consent step and found the workshop after returning from Home. App Store
Connect requires an available display name before creating the app record.
The Android upload key is configured. Play Console contains Kinetic: Physics
Puzzles. Its internal track has no release. Play still lists five app content
declarations for review. App Store Connect requires sign-in to verify the iOS
record.
The public [app-ads.txt](https://games.workbench-soft.com/app-ads.txt)
returns the configured AdMob publisher. Both store links and AdMob
readiness remain open.
